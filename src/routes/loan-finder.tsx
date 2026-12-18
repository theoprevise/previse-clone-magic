import { createFileRoute } from "@tanstack/react-router";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LoanFinderQuiz from "@/components/LoanFinderQuiz";

// Separate page for a homepage tool, kept out of every visitor-identification page list.
export const Route = createFileRoute("/loan-finder")({
  head: () => ({
    meta: [
      { title: "Loan Finder | Previse Mortgage" },
      { name: "description", content: "Answer four quick questions to see which Previse Mortgage loan programs may fit your situation. No email required." },
      { property: "og:title", content: "Loan Finder | Previse Mortgage" },
      { property: "og:description", content: "Answer four quick questions to see which Previse Mortgage loan programs may fit your situation. No email required." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, follow" },
    ],
    links: [{ rel: "canonical", href: "https://previsemortgage.com/loan-finder" }],
  }),
  component: Page,
});

function Page() {
  return (
    <div className="min-h-screen bg-primary">
      <Header />
      <main className="pt-20">
        <h1 className="sr-only">Loan Finder</h1>
        <LoanFinderQuiz />
      </main>
      <Footer />
    </div>
  );
}
