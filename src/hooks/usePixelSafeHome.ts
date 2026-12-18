import { useEffect, useState } from "react";
import { isPixelSafeHome } from "@/lib/happierleads";

/**
 * False on the server and on first render; true after mount only in a document where the
 * homepage must show links instead of its form, calculator, loan finder, booking calendar and chat.
 */
export function usePixelSafeHome(): boolean {
  const [pixelSafe, setPixelSafe] = useState(false);
  useEffect(() => { setPixelSafe(isPixelSafeHome()); }, []);
  return pixelSafe;
}
