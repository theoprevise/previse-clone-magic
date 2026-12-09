import { createFileRoute } from "@tanstack/react-router";
import StateDscrPage, { type StateDscrContent } from "@/components/StateDscrPage";

const TITLE = "DSCR Loans in Maryland for Investors | Previse Mortgage";
const DESC = "Maryland DSCR loans for LLCs and rental investors. Qualify on rental income for purchases and refinances from $250K. Request a free deal review today.";
const URL = "https://previsemortgage.com/dscr-loans-maryland";

const content: StateDscrContent = {
  state: "Maryland",
  slug: "maryland",
  intro: "Previse Mortgage helps Maryland real estate investors finance rental properties with DSCR loans that qualify on the property's rental income. We broker business-purpose loans through leading investor lenders for purchases, cash-out and rate-and-term refinances.",
  propertyNotes: ["Property taxes and any ground rent or HOA dues count toward PITIA.", "Some counties and cities require rental licensing, so have your registration in order.", "Small multifamily (2–4 units) can work with DSCR if the combined rent supports the payment.", "Rate-and-term refinances can help move a rental off a short-term bridge or hard-money loan."],
  extraFaq: { q: "Can I refinance a Maryland rental with a DSCR loan?", a: "Yes. Eligible investors can do a rate-and-term or cash-out DSCR refinance, subject to lender loan-to-value limits and seasoning requirements." },
};

export const Route = createFileRoute("/dscr-loans-maryland")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "article" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: () => <StateDscrPage c={content} />,
});
