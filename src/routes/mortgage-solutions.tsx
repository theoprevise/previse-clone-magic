import { createFileRoute } from "@tanstack/react-router";
import MortgageSolutions from "@/pages/MortgageSolutions";

export const Route = createFileRoute("/mortgage-solutions")({
  head: () => ({
    meta: [
      {
        "title": "Mortgage Solutions | Home Loan Programs | Previse Mortgage"
      },
      {
        "property": "og:title",
        "content": "Mortgage Solutions | Home Loan Programs | Previse Mortgage"
      },
      {
        "name": "twitter:title",
        "content": "Mortgage Solutions | Home Loan Programs | Previse Mortgage"
      },
      {
        "name": "description",
        "content": "Mortgage solutions for every borrower: FHA, USDA, conventional, bank statement and investment loans in Pennsylvania. Find your fit and request a quote."
      },
      {
        "property": "og:description",
        "content": "Mortgage solutions for every borrower: FHA, USDA, conventional, bank statement and investment loans in Pennsylvania. Find your fit and request a quote."
      },
      {
        "name": "twitter:description",
        "content": "Mortgage solutions for every borrower: FHA, USDA, conventional, bank statement and investment loans in Pennsylvania. Find your fit and request a quote."
      },
      {
        "name": "keywords",
        "content": "mortgage solutions, home loan programs, USDA loans, FHA loans, conventional mortgage, bank statement loans, investment property financing, Pennsylvania mortgage"
      },
      {
        "property": "og:type",
        "content": "website"
      },
      {
        "property": "og:url",
        "content": "https://previsemortgage.com/mortgage-solutions"
      }
    ],
    links: [{"rel": "canonical", "href": "https://previsemortgage.com/mortgage-solutions"}],
  }),
  component: MortgageSolutions,
});
