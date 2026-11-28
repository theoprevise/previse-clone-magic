import { createFileRoute } from "@tanstack/react-router";
import Investors from "@/pages/Investors";

export const Route = createFileRoute("/investors")({
  head: () => ({
    meta: [
      {
        "title": "Real Estate Investor & DSCR Loans | Previse Mortgage"
      },
      {
        "property": "og:title",
        "content": "Real Estate Investor & DSCR Loans | Previse Mortgage"
      },
      {
        "name": "twitter:title",
        "content": "Real Estate Investor & DSCR Loans | Previse Mortgage"
      },
      {
        "name": "description",
        "content": "Real estate investor loans: DSCR, cash-out refinance, portfolio and bank statement programs. Qualify on rental income. Talk to Previse about your deal."
      },
      {
        "property": "og:description",
        "content": "Real estate investor loans: DSCR, cash-out refinance, portfolio and bank statement programs. Qualify on rental income. Talk to Previse about your deal."
      },
      {
        "name": "twitter:description",
        "content": "Real estate investor loans: DSCR, cash-out refinance, portfolio and bank statement programs. Qualify on rental income. Talk to Previse about your deal."
      },
      {
        "name": "keywords",
        "content": "investor loans, DSCR loans, investment property financing, rental property loans, real estate investor mortgage, cash-out refinance, portfolio loans, bank statement loans"
      },
      {
        "property": "og:type",
        "content": "product"
      },
      {
        "property": "og:url",
        "content": "https://previsemortgage.com/investors"
      }
    ],
    links: [{"rel": "canonical", "href": "https://previsemortgage.com/investors"}],
  }),
  component: Investors,
});
