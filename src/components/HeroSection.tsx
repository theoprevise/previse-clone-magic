import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import StructuredData from "./StructuredData";
import HeroLeadForm from "./HeroLeadForm";
import HeroInquiryLink from "./HeroInquiryLink";
import teddyImage from "@/assets/teddy-carbone-web.webp";
import teddyAvatar64 from "@/assets/teddy-carbone-avatar-64.webp";
import teddyAvatar128 from "@/assets/teddy-carbone-avatar-128.webp";
import teddyAvatar256 from "@/assets/teddy-carbone-avatar-256.webp";


/** formAsLink: show a matching link to the separate inquiry page instead of the form itself. */
const HeroSection = ({ formAsLink = false }: { formAsLink?: boolean }) => {
  return (
    <>
      <StructuredData type="service" />
      <section id="home" className="relative min-h-screen bg-gradient-to-br from-primary via-primary-dark to-primary flex items-center overflow-hidden py-24 lg:py-32" itemScope itemType="https://schema.org/FinancialService">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-accent/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-20 right-10 w-72 h-72 bg-accent/10 rounded-full blur-3xl animate-pulse delay-500"></div>
          <div className="absolute bottom-20 left-10 w-96 h-96 bg-accent/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/5 rounded-full blur-3xl animate-pulse delay-1500"></div>
        </div>
        
        {/* Background Image - using img tag for better LCP performance */}
        <img 
          src="/hero-bg.webp"
          alt=""
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
          width="1920"
          height="1080"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/40 to-primary/60"></div>
        
        <div className="relative z-10 container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left Column - Text & Image */}
            <div className="text-center lg:text-left">
              {/* Main heading */}
              <div className="mb-6">
                <span className="inline-block mb-4 text-lg md:text-xl font-medium text-accent tracking-wide">Investment Property Lending</span>
                <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white mb-4" itemProp="name">
                  <span className="block mb-2">Financing That Grows</span>
                  <span className="block bg-gradient-to-r from-accent via-accent-light to-accent bg-clip-text text-transparent">
                    Your Rental Portfolio
                  </span>
                </h1>
              </div>
              
              {/* Modern divider */}
              <div className="flex items-center justify-center lg:justify-start mb-6">
                <div className="w-16 h-0.5 bg-gradient-to-r from-transparent to-accent"></div>
                <div className="mx-3 w-2 h-2 bg-accent rounded-full"></div>
                <div className="w-16 h-0.5 bg-gradient-to-r from-accent to-transparent"></div>
              </div>

              <p className="text-lg md:text-xl text-white/90 mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed" itemProp="description">
                Previse Mortgage LLC is a mortgage broker (NMLS #2730429) here to help you finance your next investment property with confidence. We specialize in investment property loans — DSCR, fix-and-flip, multifamily, and portfolio financing that qualify on the deal, not your tax returns. Close in an LLC and scale without loan caps. We arrange investment property financing in 29 states. Primary-home purchase and refinance loans are offered in Pennsylvania and Colorado only.
              </p>

              {/* Team Photos + CTA */}
              <div className="flex flex-col items-center lg:items-start gap-6">
                <div className="flex items-center gap-6">
                  <img
                    src={teddyAvatar64}
                    srcSet={`${teddyAvatar64} 64w, ${teddyAvatar128} 128w, ${teddyAvatar256} 256w, ${teddyImage} 360w`}
                    sizes="64px"
                    alt="Teddy Carbone - Loan Officer"
                    width="64"
                    height="64"
                    className="w-16 h-16 rounded-full border-3 border-accent shadow-xl object-cover"
                  />
                  <div className="text-left">
                    <p className="text-white font-bold text-base">Teddy Carbone</p>
                    <p className="text-white/80 text-sm">Investment Loans Nationwide* · Home Loans in PA & CO</p>
                  </div>
                </div>

                <a
                  href="https://previsemortgage.my1003app.com?time=1766329396091"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    size="lg"
                    className="group bg-gradient-to-r from-accent to-accent-light hover:from-accent-light hover:to-accent text-primary border-0 px-8 py-4 rounded-full text-lg font-bold shadow-2xl hover:shadow-accent/25 transition-all duration-300 transform hover:-translate-y-1"
                  >
                    Apply Now
                    <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform duration-300" size={20} />
                  </Button>
                </a>
              </div>
            </div>

            {/* Right Column - Lead Form */}
            <div>
              {formAsLink ? <HeroInquiryLink /> : <HeroLeadForm />}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default HeroSection;