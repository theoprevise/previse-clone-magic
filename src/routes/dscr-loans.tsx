import { createFileRoute } from "@tanstack/react-router";
import DSCRLoans from "@/pages/DSCRLoans";

export const Route = createFileRoute("/dscr-loans")({
  head: () => ({
    meta: [
      {
        "title": "DSCR Loans for LLCs & Investors | Previse Mortgage"
      },
      {
        "property": "og:title",
        "content": "DSCR Loans for LLCs & Investors | Previse Mortgage"
      },
      {
        "name": "twitter:title",
        "content": "DSCR Loans for LLCs & Investors | Previse Mortgage"
      },
      {
        "name": "description",
        "content": "DSCR loans for LLCs and real estate investors in 29 states. Qualify on rental income for purchases or cash-out refinance. Get your DSCR quote today."
      },
      {
        "property": "og:description",
        "content": "DSCR loans for LLCs and real estate investors in 29 states. Qualify on rental income for purchases or cash-out refinance. Get your DSCR quote today."
      },
      {
        "name": "twitter:description",
        "content": "DSCR loans for LLCs and real estate investors in 29 states. Qualify on rental income for purchases or cash-out refinance. Get your DSCR quote today."
      },
      {
        "name": "keywords",
        "content": "DSCR loans, DSCR loans for LLCs, investment property loans, LLC mortgage loans, rental property financing, real estate investor financing, business-purpose mortgage loans, DSCR cash-out refinance, DSCR loans for rental properties"
      },
      {
        "property": "og:type",
        "content": "product"
      },
      {
        "property": "og:url",
        "content": "https://previsemortgage.com/dscr-loans"
      }
    ],
    links: [{"rel": "canonical", "href": "https://previsemortgage.com/dscr-loans"}],
  }),
  component: DSCRLoans,
});
