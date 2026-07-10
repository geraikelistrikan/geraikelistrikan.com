/* ---------------------------------------------------------------------------
   Payment provider abstraction (dormant).

   Direct-sales checkout is intentionally NOT wired up yet — the storefront is
   a pure affiliate marketplace until commerce is enabled (see docs/COMMERCE.md).
   This module defines the seam so a real gateway (Midtrans, Xendit, …) can be
   dropped in later WITHOUT touching the order/checkout code that calls it.

   To add a real provider later:
     1. Implement the `PaymentProvider` interface in e.g. `./midtrans.ts`.
     2. Register it in `getPaymentProvider()` below.
     3. Set PAYMENT_PROVIDER=midtrans (+ its API keys) in the environment.
   --------------------------------------------------------------------------- */

export interface PaymentChargeInput {
  orderId: string;
  orderNumber: string;
  amount: number; // IDR, integer
  customerName: string;
  email: string;
  phone?: string;
}

export interface PaymentChargeResult {
  /** Internal status after creating the charge. */
  status: "pending" | "paid" | "failed";
  /** Provider's reference id (e.g. Midtrans transaction_id), if any. */
  externalId?: string;
  /** URL to redirect the buyer to for payment (Snap/redirect flow), if any. */
  redirectUrl?: string;
  /** Human-readable instruction for manual flows (e.g. bank-transfer details). */
  instruction?: string;
}

export interface PaymentWebhookResult {
  orderId?: string;
  externalId?: string;
  status: "pending" | "paid" | "failed";
}

export interface PaymentProvider {
  readonly id: string;
  /** Create a charge / payment intent for an order. */
  createCharge(input: PaymentChargeInput): Promise<PaymentChargeResult>;
  /** Parse + verify an incoming gateway webhook into a normalized result. */
  verifyWebhook?(payload: unknown, headers: Record<string, string>): Promise<PaymentWebhookResult>;
}

/**
 * Default provider: manual bank transfer. Creates a `pending` payment and
 * returns transfer instructions; an admin marks it paid after confirming the
 * transfer. Requires no API keys, so it is safe to use before a gateway +
 * business entity (PT/izin) are in place.
 */
export const manualProvider: PaymentProvider = {
  id: "manual",
  async createCharge(input) {
    const bank = process.env.MANUAL_BANK_INFO ?? "Transfer bank — detail diatur di panel admin.";
    return {
      status: "pending",
      instruction: `Order ${input.orderNumber}: transfer Rp${input.amount.toLocaleString(
        "id-ID",
      )} lalu konfirmasi. ${bank}`,
    };
  },
};

/** Picks the active provider from PAYMENT_PROVIDER. Defaults to manual. */
export function getPaymentProvider(): PaymentProvider {
  const id = (process.env.PAYMENT_PROVIDER ?? "manual").toLowerCase();
  switch (id) {
    case "manual":
      return manualProvider;
    // case "midtrans": return midtransProvider;   // implement in ./midtrans.ts
    // case "xendit":   return xenditProvider;      // implement in ./xendit.ts
    default:
      // Unknown/unconfigured provider → fall back to manual so checkout never
      // hard-crashes; the admin can switch to a real gateway when ready.
      return manualProvider;
  }
}

/** True once a real (non-manual) gateway is configured. */
export function hasLiveGateway(): boolean {
  const id = (process.env.PAYMENT_PROVIDER ?? "manual").toLowerCase();
  return id !== "manual" && id !== "none" && id !== "";
}
