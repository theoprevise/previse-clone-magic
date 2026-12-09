import { Link } from "@/lib/router-compat";
import { Card } from "@/components/ui/card";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FAQStructuredData from "@/components/FAQStructuredData";
import UnifiedLeadForm from "@/components/UnifiedLeadForm";
import DscrQuickCalculator from "@/components/DscrQuickCalculator";
import { CheckCircle2 } from "lucide-react";

export type StateDscrContent = {
  state: string;
  slug: string;
  intro: string;
  propertyNotes: string[];
  extraFaq: { q: string; a: string };
};

const StateDscrPage = ({ c }: { c: StateDscrContent }) => {
  const faqs = [
    { q: `What are the DSCR loan requirements in ${c.state}?`, a: `Through Previse, ${c.state} DSCR loans generally start at a $250,000 loan amount, a 680+ credit score and a 1.25 DSCR. Down payment, reserves and terms depend on the lender program and the property.` },
    { q: `Can I close a ${c.state} DSCR loan in an LLC?`, a: "Yes. DSCR programs are business-purpose loans commonly closed in an LLC or corporation, usually with a personal guarantee. Entity ownership does not guarantee approval." },
    { q: "How is DSCR calculated?", a: "Gross monthly rent divided by the monthly PITIA payment (principal, interest, taxes, insurance and association dues). $3,000 rent against a $2,400 payment is a 1.25 DSCR." },
    c.extraFaq,
  ];
  const p = "text-white/80 leading-relaxed";
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary via-primary-dark to-primary">
      <FAQStructuredData faqs={faqs} />
      <Header />
      <main>
        <section className="py-12">
          <div className="container mx-auto px-4 grid lg:grid-cols-2 gap-12 items-start">
            <div>
              <h1 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">DSCR Loans in <span className="text-accent">{c.state}</span></h1>
              <p className={`${p} text-lg mb-6`}>{c.intro}</p>
              <div className="flex flex-wrap gap-3">
                {["$250K+ loan amounts", "680+ credit", "1.25 DSCR", "Purchase & refinance"].map((t) => (
                  <span key={t} className="px-4 py-2 bg-accent/10 border border-accent/20 rounded-full text-accent text-sm">{t}</span>
                ))}
              </div>
            </div>
            <Card id="deal-review" className="scroll-mt-24 bg-white/10 border border-white/20 p-6 md:p-8">
              <h2 className="text-xl font-bold text-white mb-4 text-center">Request a {c.state} Deal Review</h2>
              <UnifiedLeadForm source={`state_page_dscr_${c.slug}`} campaignType="dscr_investment_loan" eventName={`DSCR Loan Interest - ${c.state}`} showAddress={false} investorDeal buttonText="Request a Deal Review" />
            </Card>
          </div>
        </section>

        <section className="py-12">
          <div className="container mx-auto px-4 max-w-4xl space-y-4">
            <h2 className="text-2xl md:text-3xl font-bold text-white">How {c.state} Investors Qualify</h2>
            <p className={p}>DSCR lenders look mainly at whether the property's rent covers its monthly debt service, rather than your personal W-2 or tax-return income. Previse looks for a 1.25 DSCR or higher, a $250,000+ loan amount and a 680+ credit score.</p>
            <h3 className="text-xl font-bold text-white pt-2">Worked example</h3>
            <p className={p}>A {c.state} rental leases for $3,000 a month. The estimated payment is $1,950 principal and interest, $250 taxes, $150 insurance and $50 HOA — $2,400 PITIA. $3,000 ÷ $2,400 = <strong className="text-accent">1.25 DSCR</strong>, which meets the review target. At $2,700 rent the ratio drops to 1.13, so a larger down payment or a different program may be needed.</p>
            <h3 className="text-xl font-bold text-white pt-2">What to know about {c.state} properties</h3>
            <ul className="space-y-2">
              {c.propertyNotes.map((n) => (
                <li key={n} className="flex gap-2 text-white/80"><CheckCircle2 className="h-5 w-5 text-accent shrink-0" />{n}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="py-12">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Check a {c.state} property's numbers</h2>
            <DscrQuickCalculator />
          </div>
        </section>

        <section className="py-12">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">{c.state} DSCR Loan FAQs</h2>
            <div className="space-y-4">
              {faqs.map((f) => (
                <Card key={f.q} className="p-5 bg-white/5 border-accent/20">
                  <h3 className="text-lg font-semibold text-white mb-2">{f.q}</h3>
                  <p className="text-white/80">{f.a}</p>
                </Card>
              ))}
            </div>
            <p className="text-white/80 mt-8">Learn more: <Link to="/dscr-loans" className="text-accent underline">DSCR loans for LLCs and investors</Link> · <Link to="/learn/what-is-a-dscr-loan-pennsylvania" className="text-accent underline">how DSCR is calculated with PITIA</Link> · <Link to="/investors" className="text-accent underline">all investor loan options</Link></p>
            <p className="text-white/60 text-sm mt-6">Previse Mortgage LLC is a mortgage broker (NMLS #2730429) offering business-purpose investment property financing in {c.state} where permitted by state law. Approval, terms and program availability depend on lender guidelines, borrower qualifications and property eligibility. Not a commitment to lend.</p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default StateDscrPage;
