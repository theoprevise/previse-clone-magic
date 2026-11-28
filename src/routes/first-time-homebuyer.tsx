import { createFileRoute } from "@tanstack/react-router";
import FirstTimeHomebuyer from "@/pages/FirstTimeHomebuyer";

export const Route = createFileRoute("/first-time-homebuyer")({
  head: () => ({
    meta: [
      {
        "title": "First-Time Homebuyer Steps & Loans | Previse Mortgage"
      },
      {
        "property": "og:title",
        "content": "First-Time Homebuyer Steps & Loans | Previse Mortgage"
      },
      {
        "name": "twitter:title",
        "content": "First-Time Homebuyer Steps & Loans | Previse Mortgage"
      },
      {
        "name": "description",
        "content": "First-time homebuyer guide: down payment assistance, FHA loans and pre-approval steps explained. Buy your first home with confidence. Start your plan now."
      },
      {
        "property": "og:description",
        "content": "First-time homebuyer guide: down payment assistance, FHA loans and pre-approval steps explained. Buy your first home with confidence. Start your plan now."
      },
      {
        "name": "twitter:description",
        "content": "First-time homebuyer guide: down payment assistance, FHA loans and pre-approval steps explained. Buy your first home with confidence. Start your plan now."
      },
      {
        "name": "keywords",
        "content": "first time homebuyer, buying first home, down payment assistance, FHA loan first time buyer, how to buy a house, homebuyer guide, pre-approval, mortgage for first time buyers"
      },
      {
        "property": "og:type",
        "content": "website"
      },
      {
        "property": "og:url",
        "content": "https://previsemortgage.com/first-time-homebuyer"
      }
    ],
    links: [{"rel": "canonical", "href": "https://previsemortgage.com/first-time-homebuyer"}],
  }),
  component: FirstTimeHomebuyer,
});
