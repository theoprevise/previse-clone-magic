import { createFileRoute } from "@tanstack/react-router";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroLeadForm from "@/components/HeroLeadForm";

// Separate page for a homepage tool, kept out of every visitor-identification page list.
export const Route = createFileRoute("/get-in-touch")({
  head: () => ({
    meta: [
      { title: "Get in Touch | Previse Mortgage" },
      { name: "description", content: "Send Previse Mortgage a quick inquiry about buying, refinancing or financing an investment property, and a loan officer will be in touch." },
      { property: "og:title", content: "Get in Touch | Previse Mortgage" },
      { property: "og:description", content: "Send Previse Mortgage a quick inquiry about buying, refinancing or financing an investment property, and a loan officer will be in touch." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, follow" },
    ],
    links: [{ rel: "canonical", href: "https://previsemortgage.com/get-in-touch" }],
  }),
  component: Page,
});

function Page() {
  return (
    <div className="min-h-screen bg-primary">
      <Header />
      <main className="container mx-auto px-4 pt-32 pb-20 max-w-xl">
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-white text-center mb-8">Tell Us What You Need</h1>
        <HeroLeadForm />
      </main>
      <Footer />
    </div>
  );
}
