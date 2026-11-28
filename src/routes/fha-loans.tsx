import { createFileRoute } from "@tanstack/react-router";
import FHALoans from "@/pages/FHALoans";

export const Route = createFileRoute("/fha-loans")({
  head: () => ({
    meta: [
      {
        "title": "PA FHA Loans with Low Down Payments | Previse Mortgage"
      },
      {
        "property": "og:title",
        "content": "PA FHA Loans with Low Down Payments | Previse Mortgage"
      },
      {
        "name": "twitter:title",
        "content": "PA FHA Loans with Low Down Payments | Previse Mortgage"
      },
      {
        "name": "description",
        "content": "FHA loans in Pennsylvania with as little as 3.5% down. A strong fit for first-time buyers and lower credit scores. Get pre-approved with Previse today."
      },
      {
        "property": "og:description",
        "content": "FHA loans in Pennsylvania with as little as 3.5% down. A strong fit for first-time buyers and lower credit scores. Get pre-approved with Previse today."
      },
      {
        "name": "twitter:description",
        "content": "FHA loans in Pennsylvania with as little as 3.5% down. A strong fit for first-time buyers and lower credit scores. Get pre-approved with Previse today."
      },
      {
        "name": "keywords",
        "content": "FHA loans, FHA mortgage, first time homebuyer, low down payment, Pennsylvania FHA loans, 3.5% down payment"
      },
      {
        "property": "og:type",
        "content": "product"
      },
      {
        "property": "og:url",
        "content": "https://previsemortgage.com/fha-loans"
      }
    ],
    links: [{"rel": "canonical", "href": "https://previsemortgage.com/fha-loans"}],
  }),
  component: FHALoans,
});
