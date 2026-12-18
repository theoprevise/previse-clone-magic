import { readChoice, onConsentChange } from "./consent";
import { isLeadPostPage } from "./leadpost";

const attemptedDocuments = new WeakSet<Document>();

export const HAPPIER_LEADS_FRAME_ID = "happierleads-isolated-pixel";

/** Same production host/path/clean-URL rule as LeadPost: one reviewed list of public marketing pages. */
export function isHappierLeadsPage(url: URL): boolean {
  return isLeadPostPage(url);
}

export function canLoadHappierLeads(url: URL): boolean {
  // readChoice honors GPC and expiration; regional implied permission is never used.
  return isHappierLeadsPage(url) && readChoice("advertising") === "granted";
}

/** One controller per root document. No borrower DOM, location or identifiers enter the frame. */
export function createHappierLeadsController() {
  let frame: HTMLIFrameElement | undefined;
  let disposed = false;
  const stop = () => {
    frame?.remove(); // Destroys the third-party browsing context, not just its script tag.
    frame = undefined;
  };
  const refresh = () => {
    if (disposed) return;
    if (!canLoadHappierLeads(new URL(window.location.href))) {
      stop();
      return;
    }
    if (attemptedDocuments.has(document)) return;
    attemptedDocuments.add(document);
    const isolated = document.createElement("iframe");
    isolated.id = HAPPIER_LEADS_FRAME_ID;
    isolated.title = "Happier Leads marketing pixel";
    isolated.hidden = true;
    isolated.setAttribute("sandbox", "allow-scripts");
    isolated.setAttribute("referrerpolicy", "no-referrer");
    isolated.src = "/happierleads-pixel.html";
    isolated.onload = () => {
      if (frame !== isolated || !canLoadHappierLeads(new URL(window.location.href))) {
        stop();
        return;
      }
      // Opaque sandbox origin requires '*'; only a constant command is sent to this frame.
      isolated.contentWindow?.postMessage("happierleads:start", "*");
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
      if (!isHappierLeadsPage(new URL(href, window.location.origin))) stop();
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
