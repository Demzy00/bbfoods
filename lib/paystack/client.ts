const PAYSTACK_BASE_URL = 'https://api.paystack.co';

function paystackHeaders() {
  return {
    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
    'Content-Type': 'application/json',
  };
}

export interface InitializePaymentPayload {
  email: string;
  amount: number;            // in kobo (multiply NGN by 100)
  reference: string;
  callback_url?: string;
  metadata?: Record<string, unknown>;
}

export interface InitializePaymentResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

/** Initialize a Paystack transaction. Returns authorization_url and access_code. */
export async function initializePayment(
  payload: InitializePaymentPayload
): Promise<InitializePaymentResponse> {
  const res = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
    method: 'POST',
    headers: paystackHeaders(),
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`Paystack initialize failed: ${res.status} ${await res.text()}`);
  }

  return res.json();
}

/** Verify a Paystack transaction by reference. */
export async function verifyTransaction(reference: string) {
  const res = await fetch(
    `${PAYSTACK_BASE_URL}/transaction/verify/${encodeURIComponent(reference)}`,
    { headers: paystackHeaders() }
  );

  if (!res.ok) {
    throw new Error(`Paystack verify failed: ${res.status} ${await res.text()}`);
  }

  return res.json();
}

/** Initiate a refund on Paystack. */
export async function createRefund(payload: {
  transaction: string;  // transaction reference or id
  amount?: number;       // partial refund in kobo; omit for full refund
  merchant_note?: string;
}) {
  const res = await fetch(`${PAYSTACK_BASE_URL}/refund`, {
    method: 'POST',
    headers: paystackHeaders(),
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`Paystack refund failed: ${res.status} ${await res.text()}`);
  }

  return res.json();
}
