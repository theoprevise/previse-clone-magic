import { Outlet, Link, createRootRouteWithContext, HeadContent, Scripts, useRouter, useLocation } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, type ReactNode } from "react";
import appCss from "../styles.css?url";
import { reportLovableError } from "@/lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import ScrollToTop from "@/components/ScrollToTop";
import LeadCapturePopup from "@/components/LeadCapturePopup";
import CookieConsent from "@/components/CookieConsent";
import FloatingReviews from "@/components/FloatingReviews";
import RB2BConsentTracker from "@/components/RB2BConsentTracker";
import ApplicationStartTracker from "@/components/ApplicationStartTracker";
import NotFound from "@/pages/NotFound";
import { BUSINESS_SCHEMA, FOUNDER_SCHEMA, WEBSITE_SCHEMA, serializeSchema } from "@/lib/business-schema";

// Site-wide tracking, consent and structured-data scripts carried over from the old index.html.
const FONT_CSS = "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Playfair+Display:wght@400;700&display=swap";

const HEAD_SCRIPTS = [
  { children: "(function(){try{var old=JSON.parse(localStorage.getItem('cookie_consent')||'null');if(old&&old.version){['analytics','advertising'].forEach(function(p){var k='cookie_consent_'+p;var v=p==='analytics'?old.analytics:old.marketing;if(localStorage.getItem(k)===null&&typeof v==='boolean'){localStorage.setItem(k,JSON.stringify({choice:v?'granted':'denied',at:Date.parse(old.timestamp)||Date.now()}));}});}}catch(e){}})();\nwindow.consentAskEverywhere = false;\nwindow.dataLayer = window.dataLayer || [];\nfunction gtag() {\n  dataLayer.push(arguments);\n}\nvar outsideConsentRegions = window.consentAskEverywhere === true ? \"denied\" : \"granted\";\ngtag(\"consent\", \"default\", {\n  analytics_storage: outsideConsentRegions,\n  ad_storage: outsideConsentRegions,\n  ad_user_data: outsideConsentRegions,\n  ad_personalization: outsideConsentRegions,\n});\ngtag(\"consent\", \"default\", {\n  analytics_storage: \"denied\",\n  ad_storage: \"denied\",\n  ad_user_data: \"denied\",\n  ad_personalization: \"denied\",\n  wait_for_update: 500,\n  region:\n    \"AT,BE,BG,HR,CY,CZ,DK,EE,FI,FR,DE,GR,HU,IE,IT,LV,LT,LU,MT,NL,PL,PT,RO,SK,SI,ES,SE,IS,LI,NO,GB,CH,RE,GP,MQ,GF,YT,MF,AX,CA-QC\".split(\n      \",\",\n    ),\n});\n(function () {\n  var signals = {\n    analytics: [\"analytics_storage\"],\n    advertising: [\"ad_storage\", \"ad_user_data\", \"ad_personalization\"],\n  };\n  for (var purpose in signals) {\n    var choice = null;\n    try {\n      var saved = JSON.parse(localStorage.getItem(\"cookie_consent_\" + purpose) || \"null\");\n      if (\n        saved &&\n        (saved.choice === \"denied\" || (saved.choice === \"granted\" && Date.now() - saved.at < 365 * 86400000))\n      ) {\n        choice = saved.choice;\n      }\n    } catch (e) {}\n    if (navigator.globalPrivacyControl === true) choice = \"denied\";\n    if (!choice) continue;\n    var update = {};\n    signals[purpose].forEach(function (signal) {\n      update[signal] = choice;\n    });\n    gtag(\"consent\", \"update\", update);\n  }\n})();\n" },
  {
    // Load web fonts without blocking the first paint (display=swap keeps text visible).
    "children": "(function(){var l=document.createElement('link');l.rel='stylesheet';l.href='"+FONT_CSS+"';document.head.appendChild(l);})();"
  },

  {
    "children": "(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':\n    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],\n    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=\n    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);\n    })(window,document,'script','dataLayer','GTM-5H7FFP2N');"
  },
  {
    "src": "https://www.googletagmanager.com/gtag/js?id=G-47FS1TSS0V",
    "defer": true
  },
  {
    "children": "window.dataLayer = window.dataLayer || [];\n      function gtag(){dataLayer.push(arguments);}\n      gtag('js', new Date());\n      gtag('config', 'G-47FS1TSS0V');\n      gtag('config', 'AW-17802839913');"
  },
  {
    "children": "!function(f,b,e,v,n,t,s)\n      {if(f.fbq)return;n=f.fbq=function(){n.callMethod?\n      n.callMethod.apply(n,arguments):n.queue.push(arguments)};\n      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';\n      n.queue=[];t=b.createElement(e);t.async=!0;\n      t.src=v;s=b.getElementsByTagName(e)[0];\n      s.parentNode.insertBefore(t,s)}(window, document,'script',\n      'https://connect.facebook.net/en_US/fbevents.js');\n      fbq('init', '3304403989731026');\n      fbq('track', 'PageView');"
  },
  {
    "children": "// Load non-critical tracking scripts after page load\n      window.addEventListener('load', function() {\n        setTimeout(function() {\n          // Leadsy AI Tracking\n          var leadsy = document.createElement('script');\n          leadsy.id = 'vtag-ai-js';\n          leadsy.async = true;\n          leadsy.src = 'https://r2.leadsy.ai/tag.js';\n          leadsy.dataset.pid = '16avQfsObm2EC3LC8';\n          leadsy.dataset.version = '062024';\n          document.head.appendChild(leadsy);\n          \n          // Previse Mortgage Tracking\n          var previse = document.createElement('script');\n          previse.async = true;\n          previse.src = 'https://link.previsemortgage.com/js/external-tracking.js';\n          previse.dataset.trackingId = 'tk_33ba4ae1f9d84ee7a0d401546bdf6e2e';\n          document.head.appendChild(previse);\n\n        }, 2000); // 2 second delay after load\n      });"
  }
];

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { name: "google-site-verification", content: "7ZrNm6STv7k_u-wkW3nyiIGmef5jrUt_Gw_6yc72d0w" },
      { title: "Previse Mortgage LLC | Investment Property & DSCR Loans" },
      { name: "description", content: "Previse Mortgage LLC (NMLS# 2730429) arranges DSCR rental, multifamily, fix-and-flip and portfolio loans, plus purchase and refinance loans in Pennsylvania and Colorado." },
      { name: "author", content: "Previse Mortgage LLC" },
      { name: "application-name", content: "Previse Mortgage LLC" },
      { name: "geo.region", content: "US-PA" },
      { name: "geo.placename", content: "Spring Grove, Pennsylvania" },
      { name: "geo.position", content: "39.8784;-76.8635" },
      { name: "ICBM", content: "39.8784, -76.8635" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Previse Mortgage LLC" },
      { property: "og:locale", content: "en_US" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/favicon.png" },
      { rel: "sitemap", type: "application/xml", href: "/sitemap.xml" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "preconnect", href: "https://backend.leadconnectorhq.com" },
      { rel: "preconnect", href: "https://widgets.leadconnectorhq.com" },
      { rel: "preload", as: "style", href: FONT_CSS },
    ],
    scripts: [...HEAD_SCRIPTS, ...[BUSINESS_SCHEMA, FOUNDER_SCHEMA, WEBSITE_SCHEMA].map((schema) => ({ type: "application/ld+json", children: serializeSchema(schema) }))],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <noscript>
          <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5H7FFP2N" height="0" width="0" style={{ display: "none", visibility: "hidden" }} />
        </noscript>
        <noscript>
          <img height="1" width="1" style={{ display: "none" }} src="https://www.facebook.com/tr?id=3304403989731026&ev=PageView&noscript=1" alt="" />
        </noscript>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

const PAGES_WITH_FORMS = [
  "/", "/open-house", "/events", "/youtube", "/social",
  "/homebuyer-guide", "/offer", "/lp", "/pre-qualify", "/first-time-homebuyer", "/schedule",
  "/refinance", "/va-loans", "/fha-loans", "/conventional-loans", "/usda-loans", "/dscr-loans",
  "/colorado-dscr-loans", "/dscr-loan-guide", "/investors", "/mortgage-calculator", "/ai-readiness",
  "/pennsylvania-mortgage", "/mortgage-lender-york-pa", "/mortgage-lender-harrisburg-pa",
  "/real-estate-investment-loans",
];

function ConditionalLeadPopup() {
  const { pathname } = useLocation();
  const hide =
    PAGES_WITH_FORMS.includes(pathname) ||
    pathname.includes("thank-you") ||
    pathname.includes("-print") ||
    pathname.startsWith("/application");
  if (hide) return null;
  return <LeadCapturePopup />;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <ScrollToTop />
          <ConditionalLeadPopup />
          <CookieConsent />
          <RB2BConsentTracker />
          <ApplicationStartTracker />
        <FloatingReviews />
          <Outlet />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold">This page didn't load</h1>
        <p className="mt-2 text-muted-foreground">Something went wrong. Please try again.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={() => { router.invalidate(); reset(); }}
            className="rounded-md bg-accent px-4 py-2 text-accent-foreground"
          >
            Try again
          </button>
          <Link to="/" className="rounded-md border border-border px-4 py-2">Go home</Link>
        </div>
      </div>
    </div>
  );
}
