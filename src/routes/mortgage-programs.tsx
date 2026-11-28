import { createFileRoute } from "@tanstack/react-router";
import MortgagePrograms from "@/pages/MortgagePrograms";

export const Route = createFileRoute("/mortgage-programs")({
  head: () => ({
    meta: [
      {
        "title": "Mortgage Programs: FHA, VA, USDA & More | Previse Mortgage"
      },
      {
        "property": "og:title",
        "content": "Mortgage Programs: FHA, VA, USDA & More | Previse Mortgage"
      },
      {
        "name": "twitter:title",
        "content": "Mortgage Programs: FHA, VA, USDA & More | Previse Mortgage"
      },
      {
        "name": "description",
        "content": "Compare FHA, VA, conventional, USDA and jumbo loans at Previse Mortgage. Find the home financing program that fits your goals in PA. Explore programs now."
      },
      {
        "property": "og:description",
        "content": "Compare FHA, VA, conventional, USDA and jumbo loans at Previse Mortgage. Find the home financing program that fits your goals in PA. Explore programs now."
      },
      {
        "name": "twitter:description",
        "content": "Compare FHA, VA, conventional, USDA and jumbo loans at Previse Mortgage. Find the home financing program that fits your goals in PA. Explore programs now."
      },
      {
        "name": "keywords",
        "content": "mortgage programs, FHA loans, VA loans, conventional loans, USDA loans, jumbo loans, Pennsylvania mortgage, home loan options"
      },
      {
        "property": "og:type",
        "content": "website"
      },
      {
        "property": "og:url",
        "content": "https://previsemortgage.com/mortgage-programs"
      }
    ],
    links: [{"rel": "canonical", "href": "https://previsemortgage.com/mortgage-programs"}],
  }),
  component: MortgagePrograms,
});
