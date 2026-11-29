import { z } from 'zod';
import { INVESTMENT_STATES } from './service-areas';

export const DEAL_TRANSACTION_TYPES = ['Purchase', 'Rate/Term Refinance', 'Cash-Out Refinance'] as const;
export const DEAL_PROPERTY_TYPES = ['Single-Family Rental', '2–4 Units', 'Multifamily 5+', 'Short-Term / Airbnb'] as const;
export const MIN_INVESTOR_LOAN = 250_000;

const money = (v: string) => Number(v.replace(/[$,\s]/g, ''));
const moneyField = (label: string) =>
  z.string().trim().min(1, `${label} is required`).refine((v) => Number.isFinite(money(v)) && money(v) > 0, `Enter a valid ${label.toLowerCase()}`);

export const dealSchema = z.object({
  state: z.string().refine((v) => (INVESTMENT_STATES as readonly string[]).includes(v), 'Select a state we lend in'),
  transaction_type: z.string().refine((v) => (DEAL_TRANSACTION_TYPES as readonly string[]).includes(v), 'Select a transaction type'),
  property_type: z.string().refine((v) => (DEAL_PROPERTY_TYPES as readonly string[]).includes(v), 'Select a property type'),
  estimated_value: moneyField('Property value'),
  loan_amount: moneyField('Loan amount').refine((v) => money(v) >= MIN_INVESTOR_LOAN, 'Minimum loan amount is $250,000'),
  monthly_rent: z.string().trim().refine((v) => v === '' || (Number.isFinite(money(v)) && money(v) >= 0), 'Enter a valid monthly rent'),
}).transform((d) => ({
  ...d,
  estimated_value: money(d.estimated_value),
  loan_amount: money(d.loan_amount),
  monthly_rent: d.monthly_rent === '' ? null : money(d.monthly_rent),
}));

export type DealFields = { state: string; transaction_type: string; property_type: string; estimated_value: string; loan_amount: string; monthly_rent: string };
export type DealDetails = z.output<typeof dealSchema>;

const usd = (n: number) => `$${n.toLocaleString('en-US')}`;
export const formatDealNotes = (d: DealDetails) =>
  `Deal review: ${d.transaction_type} | ${d.property_type} | ${d.state} | Value ${usd(d.estimated_value)} | Loan ${usd(d.loan_amount)}` +
  (d.monthly_rent !== null ? ` | Rent ${usd(d.monthly_rent)}/mo` : '');

/** Formats typed digits as currency, e.g. "400000" -> "$400,000". */
export const formatCurrencyInput = (v: string) => {
  const digits = v.replace(/\D/g, '').slice(0, 10);
  return digits ? `$${Number(digits).toLocaleString('en-US')}` : '';
};
