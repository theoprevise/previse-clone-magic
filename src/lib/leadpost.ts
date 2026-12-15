import { readChoice, onConsentChange } from "./consent";

const attemptedDocuments = new WeakSet<Document>();

// Exact, intentionally small list; adding a page requires a privacy review.
export const LEADPOST_PATHS = [
  "/", "/dscr-loans", "/investors", "/real-estate-investment-loans",
  "/dscr-loans-colorado", "/dscr-loans-florida", "/dscr-loans-maryland",
  "/learn", "/learn/what-is-a-dscr-loan-pennsylvania",
  "/learn/delayed-financing-investment-property",
  "/learn/dscr-cash-out-refinance", "/learn/llc-investment-property-loans",
] as const;

export function isLeadPostPage(url: URL): boolean {
  return url.protocol === "https:" && url.port === "" &&
    ["previsemortgage.com", "www.previsemortgage.com"].includes(url.hostname) &&
    !url.search && !url.hash && (LEADPOST_PATHS as readonly string[]).includes(url.pathname);
}

export function canLoadLeadPost(url: URL): boolean {
  // readChoice honors GPC and expiration; regional implied permission is never used.
  return isLeadPostPage(url) && readChoice("advertising") === "granted";
}

/** One controller per root document. No borrower DOM, location or identifiers enter the frame. */
export function createLeadPostController() {
  let frame: HTMLIFrameElement | undefined;
  let disposed = false;
  const stop = () => {
    frame?.remove(); // Destroys the third-party browsing context, not just its script tag.
    frame = undefined;
  };
  const refresh = () => {
    if (disposed) return;
    if (!canLoadLeadPost(new URL(window.location.href))) {
      stop();
      return;
    }
    if (attemptedDocuments.has(document)) return;
    attemptedDocuments.add(document);
    const isolated = document.createElement("iframe");
    isolated.id = "leadpost-isolated-pixel";
    isolated.title = "LeadPost advertising pixel";
    isolated.hidden = true;
    isolated.setAttribute("sandbox", "allow-scripts");
    isolated.setAttribute("referrerpolicy", "no-referrer");
    isolated.src = "/leadpost-pixel.html";
    isolated.onload = () => {
      if (frame !== isolated || !canLoadLeadPost(new URL(window.location.href))) {
        stop();
        return;
      }
      // Opaque sandbox origin requires '*'; only a constant command is sent to this frame.
      isolated.contentWindow?.postMessage("leadpost:start", "*");
    };
    frame = isolated;
    document.body.appendChild(isolated);
  };
  const unsubscribe = onConsentChange(refresh);
  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", refresh);
  // GPC has no standardized change event. Also catches consent expiry/cleared storage.
  const timer = window.setInterval(refresh, 250);
  // StrictMode replays effects synchronously; only the surviving controller may attempt a load.
  queueMicrotask(refresh);
  return {
    refresh,
    beforeNavigate(href: string) {
      if (!isLeadPostPage(new URL(href, window.location.origin))) stop();
    },
    dispose() {
      disposed = true;
      stop();
      unsubscribe();
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    },
  };
}