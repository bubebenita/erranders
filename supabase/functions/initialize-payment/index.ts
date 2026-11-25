import { withSupabase } from "@supabase/server";
const PAYSTACK_INITIALIZE_URL =
  "https://api.paystack.co/transaction/initialize";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type PaystackResponse = {
  status?: boolean;
  message?: string;
  data?: {
    authorization_url?: string;
    access_code?: string;
    reference?: string;
  };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPaystackResponse(value: unknown): value is PaystackResponse {
  if (!isRecord(value) || typeof value.status !== "boolean") {
    return false;
  }

  if (value.message !== undefined && typeof value.message !== "string") {
    return false;
  }

  if (value.data !== undefined) {
    if (!isRecord(value.data)) return false;

    const { authorization_url, access_code, reference } = value.data;

    if (
      authorization_url !== undefined &&
      typeof authorization_url !== "string"
    ) return false;

    if (access_code !== undefined && typeof access_code !== "string") {
      return false;
    }

    if (reference !== undefined && typeof reference !== "string") {
      return false;
    }
  }

  return true;
}

function toSafeInteger(value: unknown): number | null {
  if (typeof value === "number" && Number.isSafeInteger(value)) {
    return value;
  }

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
        { error: "Request body must be a JSON object." },
        { status: 400 },
      );
    }

    const assignmentId = body.assignment_id;

    if (
      typeof assignmentId !== "string" ||
      !UUID_PATTERN.test(assignmentId)
    ) {
      return Response.json(
        { error: "A valid assignment ID is required." },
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

    // 1. Verify assignment ownership using the user's RLS-scoped client.
    const { data: assignment, error: assignmentError } =
      await ctx.supabase
        .from("task_assignments")
        .select("id, customer_id, status")
        .eq("id", assignmentId)
        .eq("customer_id", userId)
        .maybeSingle();

    if (assignmentError) {
      console.error("Assignment lookup failed:", assignmentError.message);

      return Response.json(
        { error: "Unable to verify this assignment." },
        { status: 500 },
      );
    }

    if (!assignment) {
      return Response.json(
        { error: "Assignment not found or access denied." },
        { status: 404 },
      );
    }

    if (assignment.status !== "assigned") {
      return Response.json(
        { error: "This assignment is not eligible for payment." },
        { status: 409 },
      );
    }

    // 2. Retrieve the customer's email.
    const { data: userData, error: userError } =
      await ctx.supabaseAdmin.auth.admin.getUserById(userId);

    if (userError || !userData.user?.email) {
      console.error("Customer email lookup failed.");

      return Response.json(
        { error: "A valid customer email is required for payment." },
        { status: 400 },
      );
    }

    // 3. Create the attempt atomically.
    // The database calculates the actual commission.
    // The supplied zero is not trusted as the final commission.
    const providerReference = `erranders-${crypto.randomUUID()}`;

    const { data: paymentData, error: paymentError } =
      await ctx.supabaseAdmin.rpc("create_payment_attempt", {
        p_assignment_id: assignmentId,
        p_customer_id: userId,
        p_provider_reference: providerReference,
        p_platform_fee_kobo: 0,
      });

    if (paymentError || !Array.isArray(paymentData) || !paymentData[0]) {
      console.error(
        "Payment attempt creation failed:",
        paymentError?.message,
      );

      return Response.json(
        { error: "Unable to create a payment attempt." },
        { status: 409 },
      );
    }

    const payment = paymentData[0];

    const amount = toSafeInteger(payment.total_amount_kobo);

    if (
      amount === null ||
      amount <= 0 ||
      typeof payment.payment_id !== "string" ||
      typeof payment.provider_reference !== "string" ||
      typeof payment.currency !== "string"
    ) {
      console.error("Invalid payment attempt returned by database.");

      return Response.json(
        { error: "Invalid payment record." },
        { status: 500 },
      );
    }

    // 4. Initialize the Paystack transaction.
    let paystackResponse: Response;

    try {
      paystackResponse = await fetch(PAYSTACK_INITIALIZE_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: userData.user.email,
          amount,
          currency: payment.currency,
          reference: payment.provider_reference,
          metadata: {
            payment_id: payment.payment_id,
            assignment_id: assignmentId,
            platform: "erranders",
          },
        }),
        signal: AbortSignal.timeout(15000),
      });
    } catch (error) {
      console.error("Paystack initialization outcome uncertain:", error);

      return Response.json(
        {
          error: "Payment initialization could not be confirmed.",
          message:
            "Do not create another payment attempt until this one is reconciled.",
        },
        { status: 502 },
      );
    }

    let rawPaystackResult: unknown;

    try {
      rawPaystackResult = await paystackResponse.json();
    } catch {
      console.error("Paystack returned an unreadable response.");

      return Response.json(
        { error: "Unable to confirm payment initialization." },
        { status: 502 },
      );
    }

    if (!isPaystackResponse(rawPaystackResult)) {
      console.error("Paystack returned an invalid response structure.");

      return Response.json(
        {
          error: "Payment initialization could not be confirmed.",
          message: "This attempt requires reconciliation.",
        },
        { status: 502 },
      );
    }

    const authorizationUrl =
      rawPaystackResult.data?.authorization_url;

    const returnedReference =
      rawPaystackResult.data?.reference;

    let validCheckoutUrl = false;

    if (typeof authorizationUrl === "string") {
      try {
        const parsedUrl = new URL(authorizationUrl);

        validCheckoutUrl =
          parsedUrl.protocol === "https:" &&
          parsedUrl.hostname === "checkout.paystack.com" &&
          !parsedUrl.username &&
          !parsedUrl.password;
      } catch {
        validCheckoutUrl = false;
      }
    }

    const validAuthorization =
      paystackResponse.ok &&
      rawPaystackResult.status === true &&
      validCheckoutUrl &&
      returnedReference === payment.provider_reference;

    if (!validAuthorization) {
      console.error(
        "Paystack initialization was not confirmed.",
        {
          httpStatus: paystackResponse.status,
          paymentId: payment.payment_id,
        },
      );

      // Do not directly mark the payment failed.
      // Only a provider-verified failed/abandoned status can do that.
      return Response.json(
        {
          error: "Payment initialization could not be confirmed.",
          message:
            "This attempt requires reconciliation before another attempt can be created.",
        },
        { status: 502 },
      );
    }

    // The database status remains initiated.
    // Verification/webhook processing will finalize the payment.
    return Response.json({
      success: true,
      payment_id: payment.payment_id,
      reference: payment.provider_reference,
      authorization_url: authorizationUrl,
    });
  }),
};