import { useEffect } from "react";

// Loads RB2B for every visitor (owner's choice: no consent gate), after page load to protect load speed.
export default function RB2BConsentTracker() {
  useEffect(() => {
    const load = () => {
      const w = window as Window & { reb2b?: { loaded: boolean } };
      if (w.reb2b) return;
      w.reb2b = { loaded: true };
      const key = "VN080HZ3LV6J";
      const s = document.createElement("script");
      s.id = "rb2b-tracker";
      s.async = true;
      s.src = "https://ddwl4m2hdecbv.cloudfront.net/b/" + key + "/" + key + ".js.gz";
      const first = document.getElementsByTagName("script")[0];
      if (first?.parentNode) first.parentNode.insertBefore(s, first);
      else document.head.appendChild(s);
    };
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });
    return () => window.removeEventListener("load", load);
  }, []);
  return null;
}
