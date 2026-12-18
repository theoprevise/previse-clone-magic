import { useEffect, useState } from "react";
import { onConsentChange } from "@/lib/consent";
import { isPixelSafeHome, onHappierLeadsPermissionChange } from "@/lib/happierleads";

/**
 * False on the server and on first render; true after mount only in a document where the
 * homepage must show links instead of its form, calculator, loan finder, booking calendar and chat.
 */
export function usePixelSafeHome(): boolean {
  const [pixelSafe, setPixelSafe] = useState(false);
  useEffect(() => {
    const update = () => setPixelSafe(isPixelSafeHome());
    update();
    // Without a saved answer the decision waits for the visitor's region, or for an answer given meanwhile.
    const offRegion = onHappierLeadsPermissionChange(update);
    const offConsent = onConsentChange(update);
    return () => { offRegion(); offConsent(); };
  }, []);
  return pixelSafe;
}
