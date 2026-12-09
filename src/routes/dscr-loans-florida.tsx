import { createFileRoute } from "@tanstack/react-router";
import StateDscrPage, { type StateDscrContent } from "@/components/StateDscrPage";

const TITLE = "DSCR Loans in Florida for Investors | Previse Mortgage";
const DESC = "Florida DSCR loans for LLCs and rental investors. Qualify on rental income for purchases and refinances from $250K. Request a free deal review today.";
const URL = "https://previsemortgage.com/dscr-loans-florida";

const content: StateDscrContent = {
  state: "Florida",
  slug: "florida",
  intro: "Previse Mortgage helps Florida real estate investors finance rental properties with DSCR loans that qualify on the property's rental income. We broker business-purpose loans through leading investor lenders for purchases, cash-out and rate-and-term refinances.",
  propertyNotes: ["Homeowners and windstorm insurance can be a large part of the payment in Florida, so include a real quote in your numbers.", "Flood insurance may be required depending on the property location and counts toward PITIA.", "Condo projects may face extra lender review, including building and association condition.", "Short-term rental income is considered by some programs, depending on the lender and local rules."],
  extraFaq: { q: "Does insurance affect a Florida DSCR ratio?", a: "Yes. Insurance is part of PITIA, so higher premiums raise the monthly payment and lower the ratio. Using a real insurance quote gives a more accurate estimate." },
};

export const Route = createFileRoute("/dscr-loans-florida")({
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
