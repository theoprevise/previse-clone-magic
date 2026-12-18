import { ArrowRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Stands in for the homepage inquiry form; the form itself opens on its own page as a full page load. */
const HeroInquiryLink = () => (
  <div className="bg-white/95 backdrop-blur-md rounded-2xl p-6 md:p-8 shadow-2xl border border-white/20 text-center">
    <h2 className="text-2xl font-bold text-primary mb-1">Get in Touch</h2>
    <p className="text-gray-600 mb-6 text-sm">Tell us what you need and we'll be in touch</p>
    <ul className="text-left text-sm text-gray-700 space-y-2 mb-6 max-w-xs mx-auto list-disc pl-5">
      <li>Takes about a minute</li>
      <li>Buying, refinancing or investing</li>
      <li>A loan officer reviews every inquiry</li>
    </ul>
    <Button asChild className="w-full bg-gradient-to-r from-accent to-accent-light hover:from-accent-light hover:to-accent text-primary font-bold py-6 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
      <a href="/get-in-touch">
        Open the Inquiry Form
        <ArrowRight className="ml-2" size={20} />
      </a>
    </Button>
    <a href="tel:+17178195196" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary underline">
      <Phone size={14} /> Or call or text (717) 819-5196
    </a>
  </div>
);

export default HeroInquiryLink;
