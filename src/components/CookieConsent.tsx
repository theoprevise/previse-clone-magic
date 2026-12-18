import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { X, Cookie, Shield } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { OPEN_COOKIE_SETTINGS_EVENT } from "@/lib/adConsent";
import { needsAnswer, onConsentChange, readChoice, saveChoices } from "@/lib/consent";

const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const [privacySignal, setPrivacySignal] = useState(false);
  const [preferences, setPreferences] = useState({
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    let cancelled = false;
    const refresh = () => {
      const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
      setPrivacySignal(gpc);
      setPreferences({ analytics: readChoice("analytics") === "granted", marketing: readChoice("advertising") === "granted" });
      // The first view asks about marketing only; analytics is answered under Manage.
      void needsAnswer(["advertising"]).then(required => {
        if (!cancelled) setIsVisible(!gpc && (required || readChoice("advertising") === null));
      });
    };
    refresh();
    const onOpen = () => {
      setPreferences({ analytics: readChoice("analytics") === "granted", marketing: readChoice("advertising") === "granted" });
      setShowDetails(true);
      setIsVisible(true);
    };
    const unsubscribe = onConsentChange(refresh);
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpen);
    return () => {
      cancelled = true;
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpen);
      unsubscribe();
    };
  }, []);
  useEffect(() => { if (isVisible) panel.current?.focus(); }, [isVisible]);

  // analytics === null leaves the visitor's analytics answer exactly as it is.
  const saveConsent = (analytics: boolean | null, marketing: boolean) => {
    try {
      const key = marketing ? "rb2b_consent_acceptance" : "rb2b_consent_withdrawal";
      localStorage.setItem(key, JSON.stringify({ marketing: marketing && !privacySignal, timestamp: new Date().toISOString(), page: window.location.pathname, noticeVersion: "rb2b-2026-11-30", purpose: "visitor identification and email marketing", recipient: "RB2B" }));
    } catch { /* Choices remain effective in memory if storage is unavailable. */ }
    saveChoices({ ...(analytics === null ? {} : { analytics: analytics ? "granted" as const : "denied" as const }), advertising: marketing ? "granted" : "denied" });
    setIsVisible(false);
  };


  const handleRejectNonEssential = () => {
    saveConsent(false, false);
  };

  const handleSavePreferences = () => {
    saveConsent(preferences.analytics, preferences.marketing);
  };

  if (!isVisible) return null;

  return (
    <div
      ref={panel}
      tabIndex={-1}
      role="region"
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-auto sm:w-[340px] z-[2147483647] animate-slide-up max-h-[75dvh] overflow-y-auto"
    >
      <div className="bg-primary border border-accent/20 rounded-md shadow-glow overflow-hidden">
        <div className="p-2.5">
          <div className="flex items-start gap-2">
            <Cookie className="w-3.5 h-3.5 mt-0.5 shrink-0 text-accent" />
            <p className="flex-1 text-[11px] text-muted-foreground leading-4">
              Optional cookies measure visits and support marketing. Allow marketing cookies? Closing grants no permission.{" "}
              <Link to="/privacy-policy" className="text-accent underline">
                Privacy Policy
              </Link>
            </p>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsVisible(false)}
              className="-mr-1 -mt-1 h-6 w-6 shrink-0 p-0 text-muted-foreground hover:text-foreground"
              aria-label="Close"
            >
              <X className="w-3.5 h-3.5" />
            </Button>
          </div>

          {privacySignal && <p className="mt-2 text-[11px] text-accent">Your browser’s privacy signal applies. Optional choices are disabled.</p>}

          {showDetails && (
            <div className="mt-2 p-2.5 bg-muted/30 rounded-md space-y-2 animate-fade-in border border-border/50">
              <p className="text-[11px] leading-4 text-muted-foreground">LeadPost uses an isolated pixel on selected public investor pages; it cannot access our forms, borrower information, or page query strings and fragments. Happier Leads loads directly on our homepage and a few Learning Center guide pages; there it can read the page, our site’s cookies and browser storage, and may record activity such as scrolling and clicks. While it runs, the homepage links to its inquiry form, calculator, loan finder and booking calendar on separate pages where Happier Leads does not load, and the chat is not shown. Both are for visitor identification and marketing and start only after explicit Marketing permission. Turning Marketing off stops both (the page reloads to stop Happier Leads) and removes what Happier Leads stored in your browser; your browser’s Global Privacy Control also blocks them. RB2B is a separate visitor-identification tool that currently loads independently of these choices. You can also <a href="https://app.retention.com/optout" target="_blank" rel="noopener noreferrer" className="text-accent underline">opt out of Retention.com partner advertising</a>.</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="w-3 h-3 text-accent" />
                  <span className="text-xs text-foreground">Essential</span>
                </div>
                <span className="text-[10px] text-muted-foreground">Always on</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-foreground">Analytics (Lovable, Google)</span>
                <Switch
                  aria-label="Analytics consent"
                  disabled={privacySignal}
                  checked={preferences.analytics}
                  onCheckedChange={(checked) => setPreferences(p => ({ ...p, analytics: checked }))}
                  className="data-[state=checked]:bg-accent"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-foreground">Marketing (LeadPost, Happier Leads, Google)</span>
                <Switch
                  aria-label="Marketing consent"
                  disabled={privacySignal}
                  checked={preferences.marketing}
                  onCheckedChange={(checked) => setPreferences(p => ({ ...p, marketing: checked }))}
                  className="data-[state=checked]:bg-accent"
                />
              </div>
            </div>
          )}

          <div className="mt-2 flex items-center justify-end gap-1.5">
            {showDetails ? (
              <>
                <Button
                  onClick={handleSavePreferences}
                  size="sm"
                  className="h-7 bg-accent px-3 text-[11px] text-accent-foreground hover:bg-accent/90"
                >
                  Save choices
                </Button>
                <Button
                  onClick={handleRejectNonEssential}
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 text-[11px] text-muted-foreground hover:text-foreground"
                >
                  Turn all off
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={() => saveConsent(null, true)}
                  disabled={privacySignal}
                  size="sm"
                  aria-label="Yes, allow marketing cookies"
                  className="h-7 bg-accent px-4 text-[11px] text-accent-foreground hover:bg-accent/90"
                >
                  Yes
                </Button>
                <Button
                  onClick={() => saveConsent(null, false)}
                  size="sm"
                  variant="outline"
                  aria-label="No, do not allow marketing cookies"
                  className="h-7 border-white/60 bg-transparent px-4 text-[11px] text-white hover:bg-white/10 hover:text-white"
                >
                  No
                </Button>
                <Button
                  onClick={() => setShowDetails(true)}
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 text-[11px] text-muted-foreground hover:text-foreground"
                >
                  Manage
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Extend window type for gtag
declare global {
  interface Window {
    dataLayer: Record<string, unknown>[];
    gtag: (...args: unknown[]) => void;
  }
}

export default CookieConsent;
