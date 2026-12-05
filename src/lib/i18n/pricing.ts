import type { Currency } from "./region";

/**
 * Regional price configuration: the ONE place real prices are set.
 *
 * No commercial prices have been approved, so nothing is defined and the interface must show
 * no price (see resolveBilling). When prices are approved, add them here, per currency, in
 * major units (9.99 = nine dollars ninety-nine). The same amounts must exist in the payment
 * provider (for example Stripe prices); this file never converts between currencies.
 */
export interface PlanPrice {
  monthly?: number;
  yearly?: number;
}

export const PLAN_PRICES: Partial<Record<Currency, PlanPrice>> = {};

/**
 * Currencies the payment provider will actually charge in. Empty until a provider is
 * connected. Showing a price in a currency is NOT the same as charging in it.
 */
export const BILLING_CURRENCIES: readonly Currency[] = [];

export interface ResolvedBilling {
  displayCurrency: Currency;
  /** The currency a payment would really use, or null while payments don't exist. */
  billingCurrency: Currency | null;
  /** Configured price for the display currency, or null: show nothing rather than guess. */
  price: PlanPrice | null;
  /** True when the user would be charged in a different currency than the one displayed. */
  chargedInDifferentCurrency: boolean;
}

export function resolveBilling(displayCurrency: Currency): ResolvedBilling {
  const billingCurrency = BILLING_CURRENCIES.includes(displayCurrency) ? displayCurrency : null;
  return {
    displayCurrency,
    billingCurrency,
    price: PLAN_PRICES[displayCurrency] ?? null,
    chargedInDifferentCurrency: billingCurrency === null && BILLING_CURRENCIES.length > 0,
  };
}
