import SEOHead from "@/components/SEOHead";
import React from 'react';
import LandingPageTemplate from '@/components/LandingPageTemplate';
import UnifiedLeadForm from '@/components/UnifiedLeadForm';
import { Card } from '@/components/ui/card';
import { Play, Bell, FileText, Video, TrendingUp, Gift } from 'lucide-react';
import teddyImage from '@/assets/teddy-carbone.jpg';
import { Link } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';

const YouTube = () => {
  const benefits = [
    {
      title: "Weekly Video Content",
      description: "New educational videos every week covering mortgage tips, market updates, and homebuying strategies.",
      icon: <Video className="h-6 w-6" />,
    },
    {
      title: "Market Updates",
      description: "Stay informed with the latest mortgage rate trends and housing market analysis.",
      icon: <TrendingUp className="h-6 w-6" />,
    },
    {
      title: "Step-by-Step Guides",
      description: "Easy-to-follow tutorials on navigating the mortgage and homebuying process.",
      icon: <FileText className="h-6 w-6" />,
    },
    {
      title: "Early Access",
      description: "Get notified about new videos before anyone else and access exclusive subscriber content.",
      icon: <Bell className="h-6 w-6" />,
    },
    {
      title: "Free Resources",
      description: "Download free guides, checklists, and calculators to help with your homebuying journey.",
      icon: <Gift className="h-6 w-6" />,
    },
    {
      title: "Live Q&A Sessions",
      description: "Join our live streams and get your mortgage questions answered in real-time.",
      icon: <Play className="h-6 w-6" />,
    },
  ];

  const faqs = [
    {
      question: "How often do you post new videos?",
      answer: "We post new educational content every week, including market updates, tips, and in-depth guides on mortgage topics.",
    },
    {
      question: "What kind of content can I expect?",
      answer: "Our videos cover everything from first-time homebuyer tips to advanced mortgage strategies, rate analysis, and real client success stories.",
    },
    {
      question: "Are there any exclusive resources for subscribers?",
      answer: "Yes! Subscribers get access to free downloadable guides, checklists, and early notifications about new content and events.",
    },
    {
      question: "Can I request specific topics?",
      answer: "Absolutely! We love hearing from our community. Submit your questions and topic suggestions, and we may feature them in future videos.",
    },
  ];

  const speaker = {
    name: "Teddy Carbone",
    title: "Senior Mortgage Advisor & Content Creator",
    image: teddyImage,
    bio: "Teddy creates educational content to help demystify the mortgage process. His straightforward approach and practical tips have helped thousands of viewers prepare for homeownership.",
  };

  // Featured video section
  const FeaturedVideo = () => (
    <section className="py-16 md:py-20">
      <div className="container mx-auto px-4">
        <h2 className="heading-section text-center text-foreground mb-8">
          Featured Video
        </h2>
        <Card className="max-w-4xl mx-auto overflow-hidden bg-card border-border">
          <div className="aspect-video bg-muted flex items-center justify-center">
            <div className="text-center p-8">
              <Play className="h-16 w-16 text-accent mx-auto mb-4" />
              <p className="text-muted-foreground">
                Subscribe below to get access to our latest video content and exclusive resources.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );

  const exploreLinks = [
    { label: "DSCR Loans", path: "/dscr-loans", desc: "Qualify on a rental property's income instead of your personal income." },
    { label: "Investment Loans Nationwide", path: "/real-estate-investment-loans", desc: "Business-purpose financing in our 29 approved states." },
    { label: "First-Time Homebuyer Guide", path: "/first-time-homebuyer", desc: "Steps to buying your first home in Pennsylvania or Colorado." },
    { label: "Refinance Options", path: "/refinance", desc: "Rate-and-term and cash-out refinance basics." },
    { label: "Mortgage Calculator", path: "/mortgage-calculator", desc: "Estimate a monthly payment before you talk to us." },
    { label: "Mortgage Learning Center", path: "/learn", desc: "Plain-language answers to common mortgage questions." },
  ];

  const ExploreSection = () => (
    <section className="py-16 md:py-20">
      <div className="container mx-auto px-4 max-w-5xl">
        <h2 className="heading-section text-center text-foreground mb-4">
          Keep Learning on Our Website
        </h2>
        <p className="text-center text-muted-foreground mb-10">
          Go deeper on the topics we cover in our videos.
        </p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exploreLinks.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className="block h-full rounded-xl border border-border bg-card p-5 transition-colors hover:border-accent"
              >
                <h3 className="font-semibold text-accent mb-1">{item.label}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
            <Link to="/mortgage-programs">Explore Mortgage Programs</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="bg-white text-black hover:bg-white/90">
            <Link to="/schedule">Schedule a Consultation</Link>
          </Button>
        </div>
      </div>
    </section>
  );

  return (
    <>
      <SEOHead
        title="Mortgage Tips on YouTube | Previse Mortgage"
        description="Watch Previse Mortgage videos with mortgage tips, market insights and investor loan guidance, and get free resources by email."
        canonicalUrl="https://previsemortgage.com/youtube"
      />
    <LandingPageTemplate
      heroTitle="Get Expert Mortgage Tips & Market Insights"
      heroSubtitle="YouTube Channel"
      heroDescription="Subscribe to our channel and get weekly videos with mortgage tips, market updates, and homebuying strategies delivered straight to your inbox."
      formComponent={
        <UnifiedLeadForm
          campaignType="youtube_channel_subscriber"
          source="youtube_landing_page"
          eventName="YouTube Channel Subscriber Lead"
          submitButtonText="Get Free Resources"
          successRedirectPath="/youtube-thank-you"
        />
      }
      formTitle="Subscribe for Free Resources"
      formDescription="Enter your info to get notified about new videos and download our free homebuyer guides."
      benefits={benefits}
      benefitsTitle="What You'll Get"
      speaker={speaker}
      faqs={faqs}
      ctaTitle="Never Miss a Video"
      ctaDescription="Join our growing community of informed homebuyers and stay ahead of the market."
      backLink="/"
      backLinkText="Back to Home"
      additionalSections={<><FeaturedVideo /><ExploreSection /></>}
    />
    </>
  );
};

export default YouTube;
