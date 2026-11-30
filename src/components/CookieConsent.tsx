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
      void needsAnswer(["analytics", "advertising"]).then(required => {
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

  const saveConsent = (analytics: boolean, marketing: boolean) => {
    try {
      const key = marketing ? "rb2b_consent_acceptance" : "rb2b_consent_withdrawal";
      localStorage.setItem(key, JSON.stringify({ marketing: marketing && !privacySignal, timestamp: new Date().toISOString(), page: window.location.pathname, noticeVersion: "rb2b-2026-11-30", purpose: "visitor identification and email marketing", recipient: "RB2B" }));
    } catch { /* Choices remain effective in memory if storage is unavailable. */ }
    saveChoices({ analytics: analytics ? "granted" : "denied", advertising: marketing ? "granted" : "denied" });
    setIsVisible(false);
  };

  const handleAcceptAll = () => {
    saveConsent(true, true);
  };

  const handleRejectNonEssential = () => {
    saveConsent(false, false);
  };

  const handleSavePreferences = () => {
    saveConsent(preferences.analytics, preferences.marketing);
  };

  if (!isVisible) return null;

  return (
    <div ref={panel} tabIndex={-1} role="region" aria-label="Cookie preferences" className="fixed bottom-24 left-4 right-4 md:right-auto md:left-6 z-[2147483647] animate-slide-up max-h-[75dvh] overflow-y-auto">
      <div className="max-w-md bg-primary/95 backdrop-blur-md border border-accent/20 rounded-lg shadow-glow overflow-hidden">
        <div className="p-4">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-2">
              <Cookie className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-foreground">Cookie Notice</span>
            </div>
            <Button variant="ghost" size="icon"
              onClick={() => setIsVisible(false)}
              className="text-muted-foreground hover:text-foreground transition-colors p-1"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Description */}
          <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
            When you visit or log in to our website, cookies and similar technologies may be used by our online data partners or vendors to associate these activities with other personal information they or others have about you, including by association with your email. We (or service providers on our behalf) may then send communications and marketing to these email addresses. You may opt out of receiving this advertising by visiting{" "}
            <a href="https://app.retention.com/optout" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
              https://app.retention.com/optout
            </a>.{" "}
            <Link to="/privacy-policy" className="text-accent hover:underline">
              Privacy Policy
            </Link>
          </p>
          <p className="text-xs text-muted-foreground mb-3">RB2B uses visit and device information to identify visitors and associate visits with email addresses for marketing. It loads only after you accept Marketing. Closing this notice grants no permission.</p>
          {privacySignal && <p className="text-xs text-accent mb-3">Your browser’s privacy signal applies. Optional choices are disabled.</p>}

          {/* Expanded preferences */}
          {showDetails && (
            <div className="mb-3 p-3 bg-muted/30 rounded-md space-y-2 animate-fade-in border border-border/50">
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
                <span className="text-xs text-foreground">Marketing (RB2B, Google)</span>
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

          {/* Buttons */}
          <div className="flex items-center gap-2">
            <Button
              onClick={handleAcceptAll}
              disabled={privacySignal}
              size="sm"
              className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground text-xs h-8"
            >
              Accept all
            </Button>
            <Button
              onClick={handleRejectNonEssential}
              size="sm"
              className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground text-xs h-8"
            >
              Reject all
            </Button>
            {showDetails ? (
              <Button
                onClick={handleSavePreferences}
                size="sm"
                variant="ghost"
                className="text-accent hover:text-accent/80 text-xs h-8 px-2"
              >
                Save
              </Button>
            ) : (
              <Button
                onClick={() => setShowDetails(true)}
                size="sm"
                variant="ghost"
                className="text-muted-foreground hover:text-foreground text-xs h-8 px-2"
              >
                Manage
              </Button>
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
