import { createFileRoute } from "@tanstack/react-router";
import MortgageProcessExplained from "@/pages/MortgageProcessExplained";

export const Route = createFileRoute("/how-the-mortgage-process-works")({
  head: () => ({
    meta: [
      {
        "title": "Mortgage Process Explained Step by Step | Previse Mortgage"
      },
      {
        "property": "og:title",
        "content": "Mortgage Process Explained Step by Step | Previse Mortgage"
      },
      {
        "name": "twitter:title",
        "content": "Mortgage Process Explained Step by Step | Previse Mortgage"
      },
      {
        "name": "description",
        "content": "See how the mortgage process works, step by step, from pre-approval to closing day. Know what to expect at every stage. Read the guide and get started."
      },
      {
        "property": "og:description",
        "content": "See how the mortgage process works, step by step, from pre-approval to closing day. Know what to expect at every stage. Read the guide and get started."
      },
      {
        "name": "twitter:description",
        "content": "See how the mortgage process works, step by step, from pre-approval to closing day. Know what to expect at every stage. Read the guide and get started."
      },
      {
        "name": "keywords",
        "content": "how mortgages work, mortgage process explained, home loan process, buying a house steps, mortgage timeline, closing process"
      },
      {
        "property": "og:type",
        "content": "website"
      },
      {
        "property": "og:url",
        "content": "https://previsemortgage.com/how-the-mortgage-process-works"
      }
    ],
    links: [{"rel": "canonical", "href": "https://previsemortgage.com/how-the-mortgage-process-works"}],
  }),
  component: MortgageProcessExplained,
});
