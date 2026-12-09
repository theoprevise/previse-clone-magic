import { createFileRoute } from "@tanstack/react-router";
import StateDscrPage, { type StateDscrContent } from "@/components/StateDscrPage";

const TITLE = "DSCR Loans in Colorado for Investors | Previse Mortgage";
const DESC = "Colorado DSCR loans for LLCs and rental investors. Qualify on rental income for purchases and refinances from $250K. Request a free deal review today.";
const URL = "https://previsemortgage.com/dscr-loans-colorado";

const content: StateDscrContent = {
  state: "Colorado",
  slug: "colorado",
  intro: "Previse Mortgage helps Colorado real estate investors finance rental properties with DSCR loans that qualify on the property's rental income. We broker business-purpose loans through leading investor lenders for purchases, cash-out and rate-and-term refinances.",
  propertyNotes: ["Local short-term rental rules vary by city and county, so lenders may limit or exclude short-term rental income in some areas.", "HOA dues on condos and townhomes count toward PITIA and can lower the ratio.", "Mountain-area properties may carry higher insurance costs; get a quote early.", "Previse is also licensed for residential home loans in Colorado if you are buying a primary home."],
  extraFaq: { q: "Can I use Airbnb income for a Colorado DSCR loan?", a: "Some lender programs consider short-term rental income with booking history or a market rent analysis, subject to local rules. Availability depends on the lender and the property." },
};

export const Route = createFileRoute("/dscr-loans-colorado")({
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
