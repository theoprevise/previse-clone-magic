/** Preliminary DSCR estimate: monthly rent ÷ monthly PITIA. Not a qualification decision. */
export type DscrInput = { monthlyRent: number; loanAmount: number; annualRatePct: number; termYears: number; annualTaxes?: number; annualInsurance?: number; monthlyHoa?: number };
export type DscrResult = { ratio: number; principalAndInterest: number; taxes: number; insurance: number; hoa: number; monthlyDebt: number; band: 'at_or_above_1_25' | 'between_1_and_1_25' | 'below_1' };

export const DSCR_REVIEW_TARGET = 1.25;

export function estimateDscr(i: DscrInput): DscrResult | null {
  const r = i.annualRatePct / 100 / 12;
  const n = i.termYears * 12;
  if (!(i.monthlyRent > 0 && i.loanAmount > 0 && r > 0 && n > 0)) return null;
  const pi = (i.loanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const taxes = Math.max(0, i.annualTaxes ?? 0) / 12;
  const insurance = Math.max(0, i.annualInsurance ?? 0) / 12;
  const hoa = Math.max(0, i.monthlyHoa ?? 0);
  const monthlyDebt = pi + taxes + insurance + hoa;
  const ratio = i.monthlyRent / monthlyDebt;
  const band = ratio >= DSCR_REVIEW_TARGET ? 'at_or_above_1_25' : ratio >= 1 ? 'between_1_and_1_25' : 'below_1';
  return { ratio, principalAndInterest: pi, taxes, insurance, hoa, monthlyDebt, band };
}
