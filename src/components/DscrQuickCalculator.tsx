import { useId, useState } from "react";
import { Link } from "@/lib/router-compat";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { estimateDscr, DSCR_REVIEW_TARGET } from "@/lib/dscr";

const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

type Field = "monthlyRent" | "loanAmount" | "annualRatePct" | "annualTaxes" | "annualInsurance" | "monthlyHoa";
const FIELDS: { key: Field; label: string }[] = [
  { key: "monthlyRent", label: "Monthly rent ($)" },
  { key: "loanAmount", label: "Loan amount ($)" },
  { key: "annualRatePct", label: "Interest rate (%)" },
  { key: "annualTaxes", label: "Annual property taxes ($)" },
  { key: "annualInsurance", label: "Annual insurance ($)" },
  { key: "monthlyHoa", label: "Monthly HOA dues ($)" },
];

/** Inline preliminary DSCR estimate. Educational only — not a qualification decision. */
const DscrQuickCalculator = () => {
  const id = useId();
  const [v, setV] = useState<Record<Field, string>>({ monthlyRent: "3200", loanAmount: "300000", annualRatePct: "7.5", annualTaxes: "3600", annualInsurance: "1800", monthlyHoa: "0" });
  const num = (k: Field) => Number(v[k]) || 0;
  const r = estimateDscr({ monthlyRent: num("monthlyRent"), loanAmount: num("loanAmount"), annualRatePct: num("annualRatePct"), termYears: 30, annualTaxes: num("annualTaxes"), annualInsurance: num("annualInsurance"), monthlyHoa: num("monthlyHoa") });
  const bandText = !r ? "" : r.band === "at_or_above_1_25" ? `At or above the ${DSCR_REVIEW_TARGET} review target` : r.band === "between_1_and_1_25" ? `Rent covers the payment but is below the ${DSCR_REVIEW_TARGET} target` : "Rent does not cover the monthly payment";

  return (
    <Card className="bg-white/10 border border-white/20 p-6 md:p-8">
      <h3 className="text-xl font-bold text-white mb-1">Quick DSCR Estimate</h3>
      <p className="text-white/70 text-sm mb-5">30-year fixed estimate. Change any number to see the ratio update.</p>
      <div className="grid sm:grid-cols-2 gap-4">
        {FIELDS.map((f) => (
          <div key={f.key} className="space-y-1">
            <Label htmlFor={`${id}-${f.key}`} className="text-white/90">{f.label}</Label>
            <Input id={`${id}-${f.key}`} type="number" inputMode="decimal" min="0" value={v[f.key]} onChange={(e) => setV((p) => ({ ...p, [f.key]: e.target.value }))} className="h-11 text-base bg-white/5 border-white/20 text-white" />
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-lg border border-accent/30 bg-accent/10 p-4" aria-live="polite">
        {r ? (
          <>
            <p className="text-white text-lg">Estimated DSCR: <strong className="text-accent text-2xl">{r.ratio.toFixed(2)}</strong></p>
            <p className="text-white/80 text-sm mt-1">{bandText}</p>
            <p className="text-white/70 text-sm mt-2">{usd(num("monthlyRent"))} rent ÷ {usd(r.monthlyDebt)} PITIA (principal & interest {usd(r.principalAndInterest)} + taxes {usd(r.taxes)} + insurance {usd(r.insurance)} + HOA {usd(r.hoa)})</p>
          </>
        ) : (
          <p className="text-white/80">Enter rent, loan amount and rate to see an estimate.</p>
        )}
      </div>
      <p className="text-white/60 text-xs mt-4">Educational estimate only — not a preapproval, loan offer or commitment to lend. Lenders set the rent figure, rate and terms. <Link to="/mortgage-calculator" className="text-accent underline">Full calculator</Link> · <a href="#deal-review" className="text-accent underline">Request a Deal Review</a></p>
    </Card>
  );
};

export default DscrQuickCalculator;
