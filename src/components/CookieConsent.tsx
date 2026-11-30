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
      <div className="max-w-sm bg-primary border border-accent/20 rounded-lg shadow-glow overflow-hidden">
        <div className="p-3">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-2">
              <Cookie className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-foreground">Cookie Notice</span>
            </div>
            <Button variant="ghost" size="icon"
              onClick={() => setIsVisible(false)}
              className="text-muted-foreground hover:text-foreground transition-colors p-1 h-6 w-6"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Description */}
          <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
            Optional cookies measure visits. Marketing permission lets partners identify visits and associate them with email addresses for marketing. Closing grants no permission.{" "}
            <Link to="/privacy-policy" className="text-accent hover:underline">
              Privacy Policy
            </Link>
          </p>
          {privacySignal && <p className="text-xs text-accent mb-3">Your browser’s privacy signal applies. Optional choices are disabled.</p>}

          {/* Expanded preferences */}
          {showDetails && (
            <div className="mb-3 p-3 bg-muted/30 rounded-md space-y-2 animate-fade-in border border-border/50">
              <p className="text-xs text-muted-foreground">RB2B receives visit and device information only with Marketing permission. You can withdraw it here at any time or <a href="https://app.retention.com/optout" target="_blank" rel="noopener noreferrer" className="text-accent underline">opt out of partner advertising</a>.</p>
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
            {showDetails ? (
              <>
                <Button
                  onClick={handleSavePreferences}
                  size="sm"
                  className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground text-xs h-8"
                >
                  Save choices
                </Button>
                <Button
                  onClick={handleRejectNonEssential}
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground hover:text-foreground text-xs h-8 px-2"
                >
                  Turn all off
                </Button>
              </>
            ) : (
              <>
              <Button
                onClick={handleAcceptAll}
                disabled={privacySignal}
                size="sm"
                className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground text-xs h-8"
              >
                Got it
              </Button>
              <Button
                onClick={() => setShowDetails(true)}
                size="sm"
                variant="ghost"
                className="text-muted-foreground hover:text-foreground text-xs h-8 px-2"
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
