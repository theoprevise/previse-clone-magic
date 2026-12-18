import { lazy, Suspense } from "react";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import StructuredData from "@/components/StructuredData";
import SEOHead from "@/components/SEOHead";
import HomeToolLink from "@/components/HomeToolLink";
import { usePixelSafeHome } from "@/hooks/usePixelSafeHome";

// Lazy load below-fold components for better LCP
const FeaturesSection = lazy(() => import("@/components/FeaturesSection"));
const ProcessSection = lazy(() => import("@/components/ProcessSection"));
const HomeLoansContent = lazy(() => import("@/components/HomeLoansContent"));
const WhyPreviseSection = lazy(() => import("@/components/WhyPreviseSection"));
const GoogleReviewsSection = lazy(() => import("@/components/GoogleReviewsSection"));
const AboutSection = lazy(() => import("@/components/AboutSection"));
const FAQSection = lazy(() => import("@/components/FAQSection"));
const CalendlySection = lazy(() => import("@/components/CalendlySection"));
const Footer = lazy(() => import("@/components/Footer"));
const GoHighLevelChat = lazy(() => import("@/components/GoHighLevelChat"));
const FloatingContactWidget = lazy(() => import("@/components/FloatingContactWidget"));
const QuickCalculatorWidget = lazy(() => import("@/components/QuickCalculatorWidget"));
const LoanFinderQuiz = lazy(() => import("@/components/LoanFinderQuiz"));

// Minimal loading fallback that doesn't affect layout
const SectionFallback = () => <div className="min-h-[200px]" />;

const Index = () => {
  // True only in a document where the consent-gated Happier Leads script may run: the page then
  // links to its form, calculator, loan finder, booking calendar and chat instead of holding them.
  const pixelSafe = usePixelSafeHome();
  return (
    <div className="min-h-screen bg-primary">
      <SEOHead 
        title="Investment Property Loans | DSCR & Rental Financing"
        description="DSCR, multifamily, fix-and-flip and portfolio loans for investors in 29 states, with LLC closings. Home loans in PA and CO. Get your investor quote today."
        keywords="investment property loans, DSCR lender, DSCR loans, rental property financing, multifamily loans, fix and flip loans, portfolio loans, LLC mortgage, no tax return investor loan, cash-out refinance rental property"
        canonicalUrl="https://previsemortgage.com"
      />
      <StructuredData type="organization" />
      <StructuredData type="webpage" data={{
        title: "Previse Mortgage - Investment Property & DSCR Lender",
        description: "DSCR, multifamily, fix-and-flip and portfolio loans for real estate investors in 29 states, plus purchase and refinance in PA and CO.",
        url: "https://previsemortgage.com"
      }} />
      <StructuredData type="loanOrCredit" />
      <Header />
      <HeroSection formAsLink={pixelSafe} />
      <Suspense fallback={<SectionFallback />}>
        <FeaturesSection />
        <WhyPreviseSection />
        <GoogleReviewsSection />
        {pixelSafe ? (
          <>
            <HomeToolLink
              eyebrow="Interactive Tool"
              title="Estimate Your"
              highlight="Monthly Payment"
              text="See how home price, down payment, and rate affect your payment. This is an estimate only — not a commitment to lend. Subject to credit approval."
              cta="Open the Payment Calculator"
              href="/mortgage-calculator"
            />
            <HomeToolLink
              eyebrow="Loan Finder"
              title="Find Your"
              highlight="Ideal Loan"
              text="Answer 4 quick questions and we'll recommend the mortgage programs that fit your situation. No email required."
              cta="Start the Loan Finder"
              href="/loan-finder"
            />
            <HomeToolLink
              id="contact"
              eyebrow="Free · 30 Min · No Obligation"
              title="Book Your"
              highlight="Planning Session"
              text="Not a sales call — a structured mortgage education session built around your life goals, timeline, and financial picture."
              cta="Pick a Time"
              href="/schedule"
            />
          </>
        ) : (
          <>
            <QuickCalculatorWidget />
            <LoanFinderQuiz />
            <CalendlySection />
          </>
        )}
        <ProcessSection />
        <FAQSection />
        <HomeLoansContent />

        <AboutSection />

        <Footer />
        {!pixelSafe && <GoHighLevelChat />}
        <FloatingContactWidget />
      </Suspense>
    </div>
  );
};

export default Index;
