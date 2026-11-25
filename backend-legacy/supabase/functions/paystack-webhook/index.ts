import { withSupabase } from "@supabase/server";
const PAYSTACK_VERIFY_URL =
  "https://api.paystack.co/transaction/verify/";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type VerifyData = {
  id?: unknown;
  status: string;
  reference: string;
  amount: number;
  currency: string;
  fees?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value);
}

function toSafeInteger(value: unknown): number | null {
  if (isSafeInteger(value)) return value;

  if (typeof value === "string" && /^\d+$/.test(value)) {
    const parsed = Number(value);
    return Number.isSafeInteger(parsed) ? parsed : null;
  }

  return null;
}

function isVerifyResponse(
  value: unknown,
): value is { status: true; data: VerifyData } {
  if (!isRecord(value) || value.status !== true || !isRecord(value.data)) {
    return false;
  }

  return (
    typeof value.data.status === "string" &&
    typeof value.data.reference === "string" &&
    isSafeInteger(value.data.amount) &&
    value.data.amount > 0 &&
    typeof value.data.currency === "string"
  );
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function createHmac(
  secret: string,
  message: string,
): Promise<string> {
  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-512" },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(message),
  );

  return toHex(signature);
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;

  let difference = 0;

  for (let i = 0; i < a.length; i++) {
    difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return difference === 0;
}

async function verifyWebhookSignature(
  rawBody: string,
  signature: string | null,
  secretKey: string,
): Promise<boolean> {
  if (!signature || !/^[a-f0-9]{128}$/i.test(signature)) {
    return false;
  }

  const expected = await createHmac(secretKey, rawBody);

  return constantTimeEqual(
    expected.toLowerCase(),
    signature.toLowerCase(),
  );
}

async function verifyTransaction(
  reference: string,
  secretKey: string,
): Promise<VerifyData> {
  const response = await fetch(
    `${PAYSTACK_VERIFY_URL}${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(15000),
    },
  );

  if (!response.ok) {
    throw new Error(`Paystack verification failed: ${response.status}`);
  }

  const result: unknown = await response.json();

  if (!isVerifyResponse(result)) {
    throw new Error("Invalid Paystack verification response.");
  }

  return result.data;
}

export default {
  fetch: withSupabase({ auth: "none" }, async (req, ctx) => {
    if (req.method !== "POST") {
      return Response.json(
        { error: "Method not allowed." },
        { status: 405 },
      );
    }

    const secretKey = Deno.env.get("PAYSTACK_SECRET_KEY");

    if (!secretKey) {
      console.error("PAYSTACK_SECRET_KEY is not configured.");

      return Response.json(
        { error: "Webhook configuration error." },
        { status: 500 },
      );
    }

    // 1. Read the raw request body with a strict size limit.
    const MAX_BODY_SIZE = 1_000_000;

    const contentLengthHeader = req.headers.get("content-length");

    if (contentLengthHeader !== null) {
      const contentLength = Number(contentLengthHeader);

      if (!Number.isSafeInteger(contentLength) || contentLength < 0) {
        return Response.json(
          { error: "Invalid content length." },
          { status: 400 },
        );
      }

      if (contentLength > MAX_BODY_SIZE) {
        return Response.json(
          { error: "Request body too large." },
          { status: 413 },
        );
      }
    }

    const reader = req.body?.getReader();

    if (!reader) {
      return Response.json(
        { error: "Request body is missing." },
        { status: 400 },
      );
    }

    const chunks: Uint8Array[] = [];
    let totalSize = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        totalSize += value.byteLength;

        if (totalSize > MAX_BODY_SIZE) {
          await reader.cancel();

          return Response.json(
            { error: "Request body too large." },
            { status: 413 },
          );
        }

        chunks.push(value);
      }
    } catch {
      return Response.json(
        { error: "Unable to read request body." },
        { status: 400 },
      );
    }

    const bodyBytes = new Uint8Array(totalSize);
    let offset = 0;

    for (const chunk of chunks) {
      bodyBytes.set(chunk, offset);
      offset += chunk.byteLength;
    }

    let rawBody: string;

    try {
      rawBody = new TextDecoder("utf-8", { fatal: true }).decode(bodyBytes);
    } catch {
      return Response.json(
        { error: "Invalid request encoding." },
        { status: 400 },
      );
    }

    // 2. Verify Paystack's HMAC signature against the raw body.
    const signature = req.headers.get("x-paystack-signature");

    let signatureValid = false;

    try {
      signatureValid = await verifyWebhookSignature(
        rawBody,
        signature,
        secretKey,
      );
    } catch (error) {
      console.error("Webhook signature verification failed:", error);
    }

    if (!signatureValid) {
      return Response.json(
        { error: "Invalid webhook signature." },
        { status: 401 },
      );
    }

    // 3. Parse the verified payload.
    let payload: unknown;

    try {
      payload = JSON.parse(rawBody);
    } catch {
      return Response.json(
        { error: "Invalid JSON payload." },
        { status: 400 },
      );
    }

    if (
      !isRecord(payload) ||
      typeof payload.event !== "string" ||
      !isRecord(payload.data)
    ) {
      return Response.json(
        { error: "Invalid webhook payload." },
        { status: 400 },
      );
    }

    const eventType = payload.event;
    const transaction = payload.data;

    const reference =
      typeof transaction.reference === "string"
        ? transaction.reference
        : null;

    // Preserve exact string transaction IDs.
    // Unsafe numeric IDs are rejected rather than rounded.
    const transactionId =
      typeof transaction.id === "string"
        ? transaction.id
        : isSafeInteger(transaction.id)
          ? String(transaction.id)
          : null;

    const eventId = transactionId
      ? `${eventType}:${transactionId}`
      : reference
        ? `${eventType}:${reference}`
        : null;

    if (!eventId || eventId.length > 200) {
      return Response.json(
        { error: "Invalid or oversized webhook event identifier." },
        { status: 400 },
      );
    }

    // 4. Record the event.
    const { data: recorded, error: recordError } =
      await ctx.supabaseAdmin.rpc("record_payment_webhook_event", {
        p_provider_event_id: eventId,
        p_event_type: eventType,
        p_payment_reference: reference,
        p_payload: payload,
      });

    if (recordError) {
      console.error("Webhook event recording failed:", recordError.message);

      return Response.json(
        { error: "Unable to record webhook event." },
        { status: 500 },
      );
    }

    const eventRecord = Array.isArray(recorded)
      ? recorded[0]
      : recorded;

    if (
      !isRecord(eventRecord) ||
      typeof eventRecord.event_id !== "string" ||
      !UUID_PATTERN.test(eventRecord.event_id)
    ) {
      console.error("Invalid webhook event record returned.");

      return Response.json(
        { error: "Unable to process webhook event." },
        { status: 500 },
      );
    }

    const eventDatabaseId = eventRecord.event_id;

    if (eventRecord.current_status === "processed") {
      return Response.json({ received: true, duplicate: true });
    }

    // 5. Claim the event to prevent concurrent processing.
    const { data: claimed, error: claimError } =
      await ctx.supabaseAdmin.rpc("claim_payment_webhook_event", {
        p_event_id: eventDatabaseId,
      });

    if (claimError) {
      console.error("Webhook event claim failed:", claimError.message);

      return Response.json(
        { error: "Unable to claim webhook event." },
        { status: 500 },
      );
    }

    if (claimed !== true) {
      return Response.json({
        received: true,
        processing: true,
      });
    }

    let processingError: string | null = null;

    try {
      // Unsupported events are acknowledged without changing payments.
      if (eventType !== "charge.success") {
        const { error } = await ctx.supabaseAdmin.rpc(
          "finish_payment_webhook_event",
          {
            p_event_id: eventDatabaseId,
            p_processing_status: "processed",
            p_processing_error: null,
          },
        );

        if (error) throw error;

        return Response.json({
          received: true,
          ignored: true,
        });
      }

      if (!reference) {
        throw new Error("Successful charge has no payment reference.");
      }

      // 6. Find the corresponding payment.
      const { data: payment, error: paymentError } =
        await ctx.supabaseAdmin
          .from("payments")
          .select(`
            id,
            provider,
            provider_reference,
            currency,
            task_amount_kobo,
            platform_fee_kobo,
            total_amount_kobo,
            status,
            provider_transaction_id,
            merchant_processing_fee_kobo
          `)
          .eq("provider", "paystack")
          .eq("provider_reference", reference)
          .maybeSingle();

      if (paymentError) throw paymentError;

      if (!payment) {
        throw new Error("No payment matches this Paystack reference.");
      }

      const taskAmount = toSafeInteger(payment.task_amount_kobo);
      const platformFee = toSafeInteger(payment.platform_fee_kobo);
      const storedTotal = toSafeInteger(payment.total_amount_kobo);

      if (
        taskAmount === null ||
        platformFee === null ||
        storedTotal === null ||
        taskAmount <= 0 ||
        platformFee < 0
      ) {
        throw new Error("Invalid payment amount in database.");
      }

      const expectedAmount = taskAmount + platformFee;

      if (
        !Number.isSafeInteger(expectedAmount) ||
        storedTotal !== expectedAmount
      ) {
        throw new Error("Stored payment total does not match expected amount.");
      }

      // 7. Independently verify the transaction with Paystack.
      const verified = await verifyTransaction(reference, secretKey);

      if (
        verified.reference !== payment.provider_reference ||
        verified.amount !== expectedAmount ||
        verified.currency !== payment.currency
      ) {
        throw new Error("Paystack transaction does not match payment.");
      }

      if (verified.status !== "success") {
        throw new Error(
          `Paystack transaction status is ${verified.status}.`,
        );
      }

      const merchantProcessingFee = toSafeInteger(verified.fees);

      const verifiedTransactionId =
        typeof verified.id === "string"
          ? verified.id
          : isSafeInteger(verified.id)
            ? String(verified.id)
            : null;

      if (
        merchantProcessingFee === null ||
        merchantProcessingFee < 0 ||
        verifiedTransactionId === null ||
        !/^[1-9]\d*$/.test(verifiedTransactionId)
      ) {
        throw new Error("Invalid verified transaction details.");
      }

      // 8. Atomically finalize the payment and post its ledger entries.
      // Paystack's processing fee is absorbed by Erranders.
      // The customer pays only task amount + platform commission.
      const { data: ledgerEntriesCreated, error: finalizationError } =
        await ctx.supabaseAdmin.rpc(
          "apply_verified_payment_success",
          {
            p_payment_id: payment.id,
            p_verified_reference: verified.reference,
            p_provider_transaction_id: verifiedTransactionId,
            p_verified_amount_kobo: verified.amount,
            p_currency: verified.currency,
            p_merchant_processing_fee_kobo: merchantProcessingFee,
          },
        );

      if (finalizationError) {
        throw new Error(
          `Atomic payment finalization failed: ${finalizationError.message}`,
        );
      }

      if (
        typeof ledgerEntriesCreated !== "number" ||
        !Number.isInteger(ledgerEntriesCreated) ||
        ledgerEntriesCreated < 0
      ) {
        throw new Error("Invalid ledger result returned by database.");
      }

      console.info("Payment finalized through atomic RPC.", {
        paymentId: payment.id,
        ledgerEntriesCreated,
      });
    } catch (error) {
      processingError = (
        error instanceof Error
          ? error.message
          : "Unknown webhook processing error."
      ).slice(0, 1000);

      console.error("Webhook processing failed:", processingError);
    }

    // 9. Record the final processing result.
    const { error: finishError } = await ctx.supabaseAdmin.rpc(
      "finish_payment_webhook_event",
      {
        p_event_id: eventDatabaseId,
        p_processing_status: processingError ? "failed" : "processed",
        p_processing_error: processingError,
      },
    );

    if (finishError) {
      console.error(
        "Webhook event finalization failed:",
        finishError.message,
      );

      return Response.json(
        { error: "Webhook processing requires retry." },
        { status: 500 },
      );
    }

    if (processingError) {
      return Response.json(
        { error: "Webhook processing failed. Paystack should retry." },
        { status: 500 },
      );
    }

    return Response.json({
      received: true,
      processed: true,
    });
  }),
};