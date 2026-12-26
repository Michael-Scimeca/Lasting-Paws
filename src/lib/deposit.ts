/**
 * Shared order-deposit configuration for Lasting Paws.
 * A 50% deposit locks in the customer's place in the Schaumburg engraving queue
 * and covers their scaled proof. Remaining balance is due by email link only
 * after proof approval; deposit is 100% refundable if cancelled before approval.
 */

export const DEPOSIT_RATE = 0.5;
export const DEPOSIT_PERCENT = Math.round(DEPOSIT_RATE * 100);

export type PaymentPlan = "deposit" | "full";
export type PaymentMethod = "card" | "apple_pay" | "shop_pay" | "paypal";

export interface DepositBreakdown {
  total: number;
  depositPercent: number;
  depositAmount: number;
  balanceDue: number;
  amountDueToday: number;
}

export function calculateDeposit(
  total: number,
  plan: PaymentPlan = "deposit",
  rate: number = DEPOSIT_RATE,
): DepositBreakdown {
  // Tax puts cents on a total, so only the deposit is rounded to a whole
  // dollar. The two payments always add up to the total exactly.
  const cents = (n: number) => Math.round(n * 100) / 100;
  const safeTotal = Math.max(0, cents(Number.isFinite(total) ? total : 0));
  const clampedRate = Math.max(0, Math.min(1, rate));
  const depositPercent = Math.round(clampedRate * 100);
  if (safeTotal === 0) {
    return {
      total: 0,
      depositPercent,
      depositAmount: 0,
      balanceDue: 0,
      amountDueToday: 0,
    };
  }

  const rawDeposit =
    clampedRate === 0
      ? 0
      : clampedRate === 1
        ? safeTotal
        : Math.min(safeTotal, Math.max(1, Math.round(safeTotal * clampedRate)));
  const amountDueToday = plan === "full" ? safeTotal : rawDeposit;
  const balanceDue = Math.max(0, cents(safeTotal - amountDueToday));

  return {
    total: safeTotal,
    depositPercent,
    depositAmount: rawDeposit,
    balanceDue,
    amountDueToday,
  };
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  card: "Credit / Debit Card",
  apple_pay: "Apple Pay",
  shop_pay: "Shop Pay",
  paypal: "PayPal",
};
