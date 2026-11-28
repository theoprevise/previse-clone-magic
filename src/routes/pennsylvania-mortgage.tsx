import { createFileRoute } from "@tanstack/react-router";
import PennsylvaniaMortgage from "@/pages/PennsylvaniaMortgage";

export const Route = createFileRoute("/pennsylvania-mortgage")({
  head: () => ({
    meta: [
      {
        "title": "Pennsylvania Mortgage Lender & Loans | Previse Mortgage"
      },
      {
        "property": "og:title",
        "content": "Pennsylvania Mortgage Lender & Loans | Previse Mortgage"
      },
      {
        "name": "twitter:title",
        "content": "Pennsylvania Mortgage Lender & Loans | Previse Mortgage"
      },
      {
        "name": "description",
        "content": "Licensed Pennsylvania mortgage lender for FHA, conventional, USDA and DSCR loans in every PA county. Competitive rates, personal service. Get started now."
      },
      {
        "property": "og:description",
        "content": "Licensed Pennsylvania mortgage lender for FHA, conventional, USDA and DSCR loans in every PA county. Competitive rates, personal service. Get started now."
      },
      {
        "name": "twitter:description",
        "content": "Licensed Pennsylvania mortgage lender for FHA, conventional, USDA and DSCR loans in every PA county. Competitive rates, personal service. Get started now."
      },
      {
        "name": "keywords",
        "content": "Pennsylvania mortgage lender, PA home loans, mortgage broker Pennsylvania, PA mortgage rates, Spring Grove PA mortgage, York County mortgage, Pennsylvania FHA loans, PA first time homebuyer, Pennsylvania refinance, PA USDA loans, mortgage company Pennsylvania"
      },
      {
        "property": "og:type",
        "content": "website"
      },
      {
        "property": "og:url",
        "content": "https://previsemortgage.com/pennsylvania-mortgage"
      }
    ],
    links: [{"rel": "canonical", "href": "https://previsemortgage.com/pennsylvania-mortgage"}],
  }),
  component: PennsylvaniaMortgage,
});
