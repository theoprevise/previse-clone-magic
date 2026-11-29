import { describe, it, expect } from 'vitest';
import { estimateDscr } from '@/lib/dscr';

describe('estimateDscr', () => {
  it('divides rent by full monthly PITIA', () => {
    const r = estimateDscr({ monthlyRent: 3000, loanAmount: 300000, annualRatePct: 7.5, termYears: 30, annualTaxes: 3600, annualInsurance: 1800, monthlyHoa: 0 })!;
    expect(r.principalAndInterest).toBeCloseTo(2097.64, 1);
    expect(r.monthlyDebt).toBeCloseTo(2547.64, 1);
    expect(r.ratio).toBeCloseTo(1.18, 2);
    expect(r.band).toBe('between_1_and_1_25');
  });
  it('marks 1.25 and above against the investor target', () => {
    expect(estimateDscr({ monthlyRent: 4000, loanAmount: 300000, annualRatePct: 7.5, termYears: 30 })!.band).toBe('at_or_above_1_25');
  });
  it('returns null when required inputs are missing', () => {
    expect(estimateDscr({ monthlyRent: 0, loanAmount: 300000, annualRatePct: 7.5, termYears: 30 })).toBeNull();
  });
});
