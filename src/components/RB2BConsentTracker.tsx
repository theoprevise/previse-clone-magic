import { useEffect } from "react";
import { onConsentChange } from "@/lib/consent";
import { canLoadRB2B } from "@/lib/rb2b-consent";

export default function RB2BConsentTracker() {
  useEffect(() => {
    let cancelled = false;
    let ready = false;
    let loaded = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const sync = async () => {
      const allowed = await canLoadRB2B();
      if (cancelled) return;
      if (!allowed) {
        // Removing a script cannot stop code already running: reload with the persisted refusal.
        if (loaded || document.getElementById("rb2b-tracker")) window.location.reload();
        return;
      }
      if (!ready || loaded || document.getElementById("rb2b-tracker")) return;
      loaded = true;
      const trackerWindow = window as Window & { reb2b?: { loaded: boolean } };
      trackerWindow.reb2b = { loaded: true };
      const script = document.createElement("script");
      script.id = "rb2b-tracker";
      script.async = true;
      script.src = "https://ddwl4m2hdecbv.cloudfront.net/b/VN080HZ3LV6J/VN080HZ3LV6J.js.gz";
      document.head.appendChild(script);
    };
    const afterLoad = () => {
      timer = setTimeout(() => { ready = true; void sync(); }, 2000);
    };
    const unsubscribe = onConsentChange(() => { void sync(); });
    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });
    return () => {
      cancelled = true;
      clearTimeout(timer);
      unsubscribe();
      window.removeEventListener("load", afterLoad);
    };
  }, []);
  return null;
}