import { describe, it, expect } from 'vitest';
import { dealSchema } from '@/lib/investor-deal';

const base = { state: 'Texas', transaction_type: 'Purchase', property_type: '2–4 Units', estimated_value: '400000', loan_amount: '250000', monthly_rent: '' };

describe('investor deal review', () => {
  it('accepts the $250K minimum loan', () => { expect(dealSchema.safeParse(base).success).toBe(true); });
  it('rejects loans under $250K', () => { expect(dealSchema.safeParse({ ...base, loan_amount: '249,999' }).success).toBe(false); });
  it('rejects states outside the approved list', () => { expect(dealSchema.safeParse({ ...base, state: 'California' }).success).toBe(false); });
});
