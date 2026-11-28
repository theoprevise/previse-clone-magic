import { createFileRoute } from "@tanstack/react-router";
import RealtorPartnership from "@/pages/RealtorPartnership";

export const Route = createFileRoute("/realtor-partnership")({
  head: () => ({
    meta: [
      {
        "title": "Realtor Partnership & Co-Marketing | Previse Mortgage"
      },
      {
        "property": "og:title",
        "content": "Realtor Partnership & Co-Marketing | Previse Mortgage"
      },
      {
        "name": "twitter:title",
        "content": "Realtor Partnership & Co-Marketing | Previse Mortgage"
      },
      {
        "name": "description",
        "content": "Partner with Previse Mortgage for clear, no-pressure loan guidance for your buyers and investors. No quotas, just responsive service. Let's partner up."
      },
      {
        "property": "og:description",
        "content": "Partner with Previse Mortgage for clear, no-pressure loan guidance for your buyers and investors. No quotas, just responsive service. Let's partner up."
      },
      {
        "name": "twitter:description",
        "content": "Partner with Previse Mortgage for clear, no-pressure loan guidance for your buyers and investors. No quotas, just responsive service. Let's partner up."
      },
      {
        "name": "keywords",
        "content": "realtor partnership, mortgage partner, real estate agents, co-marketing, first-time homebuyer, FHA loans, VA loans, conventional loans"
      },
      {
        "property": "og:type",
        "content": "website"
      },
      {
        "property": "og:url",
        "content": "https://previsemortgage.com/realtor-partnership"
      }
    ],
    links: [{"rel": "canonical", "href": "https://previsemortgage.com/realtor-partnership"}],
  }),
  component: RealtorPartnership,
});
