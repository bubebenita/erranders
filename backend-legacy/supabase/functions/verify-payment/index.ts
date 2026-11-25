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
  gateway_response?: unknown;
};

type VerifyResponse = {
  status: boolean;
  message?: string;
  data: VerifyData;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSafeInteger(value: unknown): value is number {
  return typeof value === "number" &&
    Number.isSafeInteger(value);
}

function isVerifyResponse(value: unknown): value is VerifyResponse {
  if (!isRecord(value) || value.status !== true || !isRecord(value.data)) {
    return false;
  }

  const data = value.data;

  return (
    typeof data.status === "string" &&
    typeof data.reference === "string" &&
    isSafeInteger(data.amount) &&
    data.amount > 0 &&
    typeof data.currency === "string"
  );
}

function toSafeInteger(value: unknown): number | null {
  if (isSafeInteger(value)) return value;

  if (typeof value === "string" && /^\d+$/.test(value)) {
    const parsed = Number(value);
    return Number.isSafeInteger(parsed) ? parsed : null;
  }

  return null;
}

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    if (req.method !== "POST") {
      return Response.json(
        { error: "Method not allowed." },
        { status: 405 },
      );
    }

    const userId = ctx.userClaims?.id;

    if (!userId) {
      return Response.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    // 1. Validate the request.
    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return Response.json(
        { error: "Invalid JSON request." },
        { status: 400 },
      );
    }

    if (!isRecord(body)) {
      return Response.json(
        { error: "Invalid request body." },
        { status: 400 },
      );
    }

    const paymentId = body.payment_id;

    if (
      typeof paymentId !== "string" ||
      !UUID_PATTERN.test(paymentId)
    ) {
      return Response.json(
        { error: "A valid payment ID is required." },
        { status: 400 },
      );
    }

    const secretKey = Deno.env.get("PAYSTACK_SECRET_KEY");

    if (!secretKey) {
      console.error("PAYSTACK_SECRET_KEY is not configured.");

      return Response.json(
        { error: "Payment service is temporarily unavailable." },
        { status: 500 },
      );
    }

    // 2. Retrieve payment through the customer's RLS-scoped client.
    const { data: payment, error: paymentError } = await ctx.supabase
      .from("payments")
      .select(`
        id,
        customer_id,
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
      .eq("id", paymentId)
      .eq("customer_id", userId)
      .maybeSingle();

    if (paymentError) {
      console.error("Payment lookup failed:", paymentError.message);

      return Response.json(
        { error: "Unable to retrieve payment." },
        { status: 500 },
      );
    }

    if (!payment) {
      return Response.json(
        { error: "Payment not found or access denied." },
        { status: 404 },
      );
    }

    if (payment.provider !== "paystack") {
      return Response.json(
        { error: "Unsupported payment provider." },
        { status: 400 },
      );
    }

    const taskAmount = toSafeInteger(payment.task_amount_kobo);
    const platformFee = toSafeInteger(payment.platform_fee_kobo);
    const expectedAmount = toSafeInteger(payment.total_amount_kobo);

    if (
      taskAmount === null ||
      platformFee === null ||
      expectedAmount === null ||
      taskAmount <= 0 ||
      platformFee < 0 ||
      expectedAmount !== taskAmount + platformFee
    ) {
      console.error("Invalid payment amounts in database.", payment.id);

      return Response.json(
        { error: "Invalid payment record." },
        { status: 500 },
      );
    }

    // 3. Independently verify the transaction with Paystack.
    let paystackResponse: Response;

    try {
      paystackResponse = await fetch(
        `${PAYSTACK_VERIFY_URL}${encodeURIComponent(payment.provider_reference)}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${secretKey}`,
            Accept: "application/json",
          },
          signal: AbortSignal.timeout(15000),
        },
      );
    } catch (error) {
      console.error("Paystack verification request failed:", error);

      return Response.json(
        { error: "Unable to verify payment right now." },
        { status: 502 },
      );
    }

    let rawResult: unknown;

    try {
      rawResult = await paystackResponse.json();
    } catch {
      return Response.json(
        { error: "Invalid response from payment provider." },
        { status: 502 },
      );
    }

    if (!paystackResponse.ok || !isVerifyResponse(rawResult)) {
      console.error("Paystack verification was unsuccessful.", {
        httpStatus: paystackResponse.status,
        paymentId: payment.id,
      });

      return Response.json(
        { error: "Unable to confirm payment status." },
        { status: 502 },
      );
    }

    const transaction = rawResult.data;

    // 4. Validate transaction identity and amount.
    if (
      transaction.reference !== payment.provider_reference ||
      transaction.amount !== expectedAmount ||
      transaction.currency !== payment.currency
    ) {
      console.error("Paystack transaction details do not match.", {
        paymentId: payment.id,
        referenceMatches:
          transaction.reference === payment.provider_reference,
        amountMatches: transaction.amount === expectedAmount,
        currencyMatches: transaction.currency === payment.currency,
      });

      return Response.json(
        { error: "Transaction details do not match this payment." },
        { status: 409 },
      );
    }

    // 5. Handle unsuccessful and incomplete transactions.
    if (transaction.status !== "success") {
      if (transaction.status === "reversed") {
        console.error("Paystack reports a reversed transaction.", {
          paymentId: payment.id,
        });

        return Response.json(
          {
            error: "This transaction has been reversed.",
            message: "The payment requires manual reconciliation.",
          },
          { status: 409 },
        );
      }

      if (
        transaction.status === "failed" ||
        transaction.status === "abandoned"
      ) {
        const failureReason =
          typeof transaction.gateway_response === "string"
            ? transaction.gateway_response.slice(0, 1000)
            : `Paystack transaction status: ${transaction.status}`;

        const { data: failureApplied, error: failureError } =
          await ctx.supabaseAdmin.rpc(
            "apply_verified_payment_failure",
            {
              p_payment_id: payment.id,
              p_verified_reference: transaction.reference,
              p_provider_status: transaction.status,
              p_failure_reason: failureReason,
            },
          );

        if (failureError) {
          console.error(
            "Verified payment failure could not be applied:",
            failureError.message,
          );

          return Response.json(
            { error: "Payment failure requires reconciliation." },
            { status: 500 },
          );
        }

        return Response.json({
          success: false,
          status: transaction.status,
          assignment_released: failureApplied,
          message: "The provider confirmed that the transaction did not complete.",
        });
      }

      // Pending, ongoing, processing and queued remain reserved.
      return Response.json(
        {
          success: false,
          status: transaction.status,
          message: "Payment has not been completed yet.",
        },
        { status: 202 },
      );
    }

    // 6. Validate successful transaction data.
    const merchantProcessingFee = toSafeInteger(transaction.fees);

    // Preserve decimal transaction IDs exactly.
    // Unsafe numeric IDs are rejected rather than rounded.
    const transactionId =
      typeof transaction.id === "string"
        ? transaction.id
        : isSafeInteger(transaction.id)
          ? String(transaction.id)
          : null;

    if (
      merchantProcessingFee === null ||
      merchantProcessingFee < 0 ||
      transactionId === null ||
      !/^[1-9]\d*$/.test(transactionId)
    ) {
      console.error("Invalid successful transaction data.", payment.id);

      return Response.json(
        { error: "Payment requires manual reconciliation." },
        { status: 502 },
      );
    }

    // 7. Atomically finalize the payment and post ledger entries.
    // The customer does not pay Paystack's processing fee.
    // The database stores that fee separately as merchant_processing_fee_kobo.
    const { data: ledgerEntries, error: finalizationError } =
      await ctx.supabaseAdmin.rpc(
        "apply_verified_payment_success",
        {
          p_payment_id: payment.id,
          p_verified_reference: transaction.reference,
          p_provider_transaction_id: transactionId,
          p_verified_amount_kobo: transaction.amount,
          p_currency: transaction.currency,
          p_merchant_processing_fee_kobo: merchantProcessingFee,
        },
      );

    if (finalizationError) {
      console.error(
        "Atomic payment finalization failed:",
        finalizationError.message,
      );

      return Response.json(
        {
          error: "Payment verification requires manual reconciliation.",
        },
        { status: 409 },
      );
    }

    return Response.json({
      success: true,
      status: "successful",
      payment_id: payment.id,
      reference: payment.provider_reference,
      ledger_entries_created: ledgerEntries,
    });
  }),
};