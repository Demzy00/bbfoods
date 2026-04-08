import crypto from 'crypto';

/**
 * Verifies a Paystack webhook signature using HMAC-SHA512.
 * The signature is in the x-paystack-signature header.
 * The secret is your Paystack secret key.
 */
export function verifyPaystackSignature(
  rawBody: string,
  signature: string
): boolean {
  if (!signature) return false;

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) throw new Error('PAYSTACK_SECRET_KEY is not set');

  const hash = crypto
    .createHmac('sha512', secret)
    .update(rawBody, 'utf8')
    .digest('hex');

  // Constant-time comparison to prevent timing attacks
  return crypto.timingSafeEqual(
    Buffer.from(hash, 'hex'),
    Buffer.from(signature, 'hex')
  );
}
