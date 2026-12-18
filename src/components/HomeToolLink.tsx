import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = { id?: string; eyebrow: string; title: string; highlight: string; text: string; cta: string; href: string };

/** A homepage section that links to a tool on its own page (opened as a full page load) instead of embedding it. */
const HomeToolLink = ({ id, eyebrow, title, highlight, text, cta, href }: Props) => (
  <section {...(id ? { id } : {})} className="py-20 bg-gradient-to-b from-primary to-primary-dark relative overflow-hidden">
    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-3xl mx-auto text-center bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 md:p-12">
        <span className="text-accent text-sm font-bold uppercase tracking-wider bg-accent/10 px-4 py-2 rounded-full">
          {eyebrow}
        </span>
        <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-white mt-6 mb-4">
          {title}{" "}
          <span className="bg-gradient-to-r from-accent via-accent-light to-accent bg-clip-text text-transparent">{highlight}</span>
        </h2>
        <p className="text-white/70 max-w-2xl mx-auto mb-8">{text}</p>
        <Button size="lg" asChild className="bg-gradient-to-r from-accent to-accent-light hover:from-accent-light hover:to-accent text-primary font-bold rounded-xl shadow-lg">
          <a href={href}>
            {cta}
            <ArrowRight className="ml-2" size={18} />
          </a>
        </Button>
      </div>
    </div>
  </section>
);

export default HomeToolLink;
