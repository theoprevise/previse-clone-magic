import { Link } from "@/lib/router-compat";
import { Card } from "@/components/ui/card";
import { ArrowRight, BookOpen } from "lucide-react";

type Resource = { to: string; label: string; desc: string };

const ALL: Resource[] = [
  { to: "/dscr-loans", label: "DSCR loans for LLCs and rental property investors", desc: "Qualify on a property's rental income instead of personal income." },
  { to: "/investors", label: "Real estate investor loan options", desc: "Compare DSCR, cash-out refinance, portfolio and bank statement programs." },
  { to: "/learn/what-is-a-dscr-loan-pennsylvania", label: "What is a DSCR loan? A plain-English guide", desc: "How the debt service coverage ratio is calculated and what lenders look for." },
  { to: "/learn/how-to-finance-a-rental-property-in-pennsylvania", label: "How to finance a rental property", desc: "Down payments, reserves and loan choices for your next rental." },
  { to: "/learn/self-employed-mortgage-options", label: "Mortgage options for self-employed borrowers", desc: "Bank statement and other alternatives when tax returns don't tell the whole story." },
  { to: "/learn/dscr-cash-out-refinance", label: "DSCR cash-out refinance", desc: "Pull equity from a rental based on its rent." },
  { to: "/learn/delayed-financing-investment-property", label: "Delayed financing after a cash purchase", desc: "Recover cash soon after buying a rental outright." },
  { to: "/learn/llc-investment-property-loans", label: "Investment property loans in an LLC", desc: "Documents and guarantees when an LLC holds the rental." },
  { to: "/dscr-loan-guide", label: "Download the DSCR loan guide", desc: "A printable checklist of DSCR requirements and documents." },
  { to: "/real-estate-investment-loans", label: "Investment property loans by state", desc: "See the states where we offer business-purpose investment financing." },
];

const InvestorResources = ({ exclude }: { exclude: string }) => (
  <section className="py-16">
    <div className="container mx-auto px-4 max-w-5xl">
      <h2 className="text-2xl md:text-3xl font-bold text-white mb-3 text-center">
        <BookOpen className="inline h-7 w-7 text-accent mr-2" />Investor Resources & Guides
      </h2>
      <p className="text-white/70 text-center mb-8">Learn the details before you talk numbers.</p>
      <div className="grid md:grid-cols-2 gap-4">
        {ALL.filter((r) => r.to !== exclude).map((r) => (
          <Link key={r.to} to={r.to} className="block group">
            <Card className="bg-white/5 border border-white/10 p-5 h-full transition-colors group-hover:bg-white/10">
              <h3 className="text-lg font-semibold text-accent mb-1 flex items-center justify-between gap-2">
                <span className="min-w-0">{r.label}</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </h3>
              <p className="text-white/70 text-sm">{r.desc}</p>
            </Card>
          </Link>
        ))}
      </div>
      <p className="text-white/80 text-center mt-8">
        DSCR loans by state:{" "}
        <Link to="/dscr-loans-colorado" className="text-accent underline">Colorado</Link>,{" "}
        <Link to="/dscr-loans-florida" className="text-accent underline">Florida</Link> and{" "}
        <Link to="/dscr-loans-maryland" className="text-accent underline">Maryland</Link>.
      </p>
      <p className="text-white/80 text-center mt-8">
        Have a specific property in mind?{" "}
        <Link to="/schedule" className="text-accent underline font-semibold">Schedule an investor financing call</Link>.
      </p>
    </div>
  </section>
);

export default InvestorResources;
