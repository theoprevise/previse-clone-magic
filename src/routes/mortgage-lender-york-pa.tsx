import { createFileRoute } from "@tanstack/react-router";
import YorkPAMortgage from "@/pages/YorkPAMortgage";

export const Route = createFileRoute("/mortgage-lender-york-pa")({
  head: () => ({
    meta: [
      {
        "title": "York, PA Mortgage Lender & Home Loans | Previse Mortgage"
      },
      {
        "property": "og:title",
        "content": "York, PA Mortgage Lender & Home Loans | Previse Mortgage"
      },
      {
        "name": "twitter:title",
        "content": "York, PA Mortgage Lender & Home Loans | Previse Mortgage"
      },
      {
        "name": "description",
        "content": "York, PA mortgage lender for FHA, conventional, USDA and investment loans, based in nearby Spring Grove. Competitive rates. Start your pre-approval today."
      },
      {
        "property": "og:description",
        "content": "York, PA mortgage lender for FHA, conventional, USDA and investment loans, based in nearby Spring Grove. Competitive rates. Start your pre-approval today."
      },
      {
        "name": "twitter:description",
        "content": "York, PA mortgage lender for FHA, conventional, USDA and investment loans, based in nearby Spring Grove. Competitive rates. Start your pre-approval today."
      },
      {
        "name": "keywords",
        "content": "mortgage lender York PA, York PA home loans, York County mortgage broker, mortgage rates York Pennsylvania, Spring Grove PA mortgage, home loans York County PA, FHA loans York PA, first time homebuyer York PA, refinance York PA, USDA loans York County"
      },
      {
        "property": "og:type",
        "content": "website"
      },
      {
        "property": "og:url",
        "content": "https://previsemortgage.com/mortgage-lender-york-pa"
      }
    ],
    links: [{"rel": "canonical", "href": "https://previsemortgage.com/mortgage-lender-york-pa"}],
  }),
  component: YorkPAMortgage,
});
