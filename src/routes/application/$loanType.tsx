import { createFileRoute, redirect } from "@tanstack/react-router";

// Formal applications live only in the external 1003 portal; old /application links forward there.
export const Route = createFileRoute("/application/$loanType")({
  beforeLoad: () => {
    throw redirect({ href: "https://previsemortgage.my1003app.com", statusCode: 301 });
  },
});
