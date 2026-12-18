import { canTrack, readChoice, onConsentChange } from "./consent";
import { shouldShowLeadPopup } from "./lead-popup-visibility";

/**
 * Happier Leads loads DIRECTLY in the page (its script needs first-party storage, which an
 * opaque sandbox denies). A direct script can read the whole document, its address, cookies
 * and browser storage, so it may only start in a document proven clean at runtime, and a
 * loaded script is only ever stopped by leaving the document (full reload or navigation).
 */
export const HAPPIER_LEADS_SRC = "https://rest.happierleads.com/v3/script?clientId=5NVZJhwX2M22qEzqkHbBMo";
export const HAPPIER_LEADS_SCRIPT_ID = "happierleads-direct-pixel";
/** Set when a field unexpectedly appeared beside the loaded script; keeps this tab blocked. */
export const HAPPIER_LEADS_BLOCK_KEY = "pm_marketing_pixel_blocked";
/** Same key LeadCapturePopup writes; once set, the timed inquiry popup never opens. */
export const LEAD_POPUP_DISMISSED_KEY = "lead_popup_dismissed";

// The homepage is allowed only in its pixel-safe layout (see isPixelSafeHome): its inquiry form,
// calculator, loan finder, booking calendar and chat are replaced by links to separate untracked pages.
export const HAPPIER_LEADS_HOME_PATH = "/";
// Reviewed pages with no inquiry form, calculator, chat or booking widget of their own.
// Adding a page requires a privacy review of everything it can render, modals included.
export const HAPPIER_LEADS_PATHS = [
  HAPPIER_LEADS_HOME_PATH,
  "/learn", "/learn/what-is-a-dscr-loan-pennsylvania",
  "/learn/delayed-financing-investment-property",
  "/learn/dscr-cash-out-refinance", "/learn/llc-investment-property-loans",
] as const;

// Chat and booking tools that run in the page and can hold or store what a visitor types.
const WIDGET_SELECTOR =
  'chat-widget, script[src*="leadconnectorhq.com"], script[src*="/js/form_embed.js"], iframe[src*="/widget/booking/"]';
const FIELD_SELECTOR =
  'form, input, textarea, select, dialog, [role="dialog"], [contenteditable]:not([contenteditable="false"])';
// Everything the official script writes (read from the script served for this client ID).
const VENDOR_KEYS = ["changed_email_b", "activeTabId", "lastTimeSentToServer"];
const VENDOR_COOKIE = "hl_ad";
const SENSITIVE_NAME = /^sb-|supabase|auth|token|password|account|user|email|borrower|applicant/i;
const SENSITIVE_VALUE = [
  /[A-Z0-9._%+-]+(?:@|%40)[A-Z0-9.-]+\.[A-Z]{2,}/i, // email address, plain or URL-encoded
  /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\./, // signed session token
  /\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/, // formatted US phone number
  /\+1\d{10}\b/,
];

export type BlockReason =
  "page" | "tab-blocked" | "navigated" | "home-layout" | "popup" | "fields" | "widgets" | "storage";

function isVendorKey(key: string): boolean {
  return key.startsWith("hl_") || VENDOR_KEYS.includes(key);
}

export function isHappierLeadsPage(url: URL): boolean {
  return url.protocol === "https:" && url.port === "" &&
    ["previsemortgage.com", "www.previsemortgage.com"].includes(url.hostname) &&
    !url.search && !url.hash && (HAPPIER_LEADS_PATHS as readonly string[]).includes(url.pathname);
}

export type Permission = "granted" | "denied" | "pending";
let regionalDefault: Permission = "pending";
let regionLookup: Promise<void> | undefined;
const permissionListeners = new Set<() => void>();

function resolveRegion(): void {
  // canTrack is the site's shared rule: opt-in regions and unknown regions need a saved Marketing "on".
  regionLookup ??= canTrack("advertising").then(allowed => allowed, () => false).then(allowed => {
    if (readChoice("advertising") !== null) { regionLookup = undefined; return; } // Reflects a saved answer, not the region.
    regionalDefault = allowed ? "granted" : "denied";
    for (const listener of [...permissionListeners]) listener();
  });
}

/**
 * The site's Marketing permission for this visitor: a saved answer or Global Privacy Control wins;
 * with no answer the regional default applies ("pending" until the region is known, then on only
 * outside opt-in regions; an unknown region counts as opt-in).
 */
export function happierLeadsPermission(): Permission {
  const choice = readChoice("advertising");
  if (choice) return choice;
  if (regionalDefault === "pending") resolveRegion();
  return regionalDefault;
}

/** Fires when the regional default becomes known. */
export function onHappierLeadsPermissionChange(listener: () => void): () => void {
  permissionListeners.add(listener);
  return () => { permissionListeners.delete(listener); };
}

export function canLoadHappierLeads(url: URL): boolean {
  return isHappierLeadsPage(url) && happierLeadsPermission() === "granted";
}

/** True when anything a visitor could type into, or a dialog, exists in the document. */
export function documentHasFields(doc: Document = document): boolean {
  return doc.querySelector(FIELD_SELECTOR) !== null;
}

/** True when browser storage or readable cookies hold a session or borrower contact details. Unreadable storage counts as sensitive. */
export function hasSensitiveStorage(): boolean {
  try {
    const entries: [string, string][] = [];
    for (const storage of [window.localStorage, window.sessionStorage]) {
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (key !== null) entries.push([key, storage.getItem(key) ?? ""]);
      }
    }
    for (const part of document.cookie.split(";")) {
      const at = part.indexOf("=");
      const name = (at < 0 ? part : part.slice(0, at)).trim();
      if (name) entries.push([name, at < 0 ? "" : part.slice(at + 1)]);
    }
    return entries.some(([key, value]) =>
      (!isVendorKey(key) && SENSITIVE_NAME.test(key)) || SENSITIVE_VALUE.some(pattern => pattern.test(value)));
  } catch {
    return true;
  }
}

/** Removes everything Happier Leads stored in this browser; other tools' entries are left alone. */
export function clearHappierLeadsStorage(): void {
  try {
    for (const storage of [window.localStorage, window.sessionStorage]) {
      const keys: string[] = [];
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (key !== null && isVendorKey(key)) keys.push(key);
      }
      for (const key of keys) storage.removeItem(key);
    }
    if (!document.cookie.includes(`${VENDOR_COOKIE}=`)) return;
    const expired = `${VENDOR_COOKIE}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    document.cookie = expired;
    const labels = window.location.hostname.split(".");
    for (let i = 0; i < labels.length - 1; i++) document.cookie = `${expired}; domain=.${labels.slice(i).join(".")}`;
  } catch { /* Storage unavailable: nothing was stored. */ }
}

function readFlag(storage: "localStorage" | "sessionStorage", key: string): boolean {
  try { return window[storage].getItem(key) !== null; } catch { return storage === "sessionStorage"; }
}

let documentEntryHref: string | undefined;
let pixelSafeHome: boolean | undefined;
let visitorInteracted = false; // The visitor typed or picked something in this document, or used an embedded tool.

/** True when no text field in the document holds anything, even text typed before the page became interactive. */
function fieldsUntouched(): boolean {
  if (visitorInteracted) return false;
  return ![...document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea")]
    .some(field => !["checkbox", "radio", "hidden", "submit", "button"].includes(field.type) && field.value !== "");
}
/** The address this document was first loaded at (first caller wins; the root tracker calls it on mount). */
function entryHrefOf(): string {
  return (documentEntryHref ??= window.location.href);
}

/**
 * Decided once per document (as soon as the Marketing permission is known) and never changed
 * afterwards: true when this document was freshly loaded at the production homepage with Marketing
 * permission and clean storage, and nothing was typed and no chat or booking tool started before the decision. The homepage then
 * renders links instead of its form, calculator, loan finder, booking calendar and chat, and only
 * that layout may load the script. False on the server and on first render (read it in an effect).
 */
export function isPixelSafeHome(): boolean {
  if (typeof window === "undefined") return false;
  if (pixelSafeHome !== undefined) return pixelSafeHome;
  const url = new URL(window.location.href);
  if (url.href !== entryHrefOf() || url.pathname !== HAPPIER_LEADS_HOME_PATH || !isHappierLeadsPage(url)) return (pixelSafeHome = false);
  const permission = happierLeadsPermission();
  if (permission === "pending") return false; // Not decided yet: the normal layout stays until the region is known.
  return (pixelSafeHome = permission === "granted" && fieldsUntouched() && !document.querySelector(WIDGET_SELECTOR) &&
    !readFlag("sessionStorage", HAPPIER_LEADS_BLOCK_KEY) && !hasSensitiveStorage());
}

type Deps = { reload: () => void; assign: (href: string) => void };
const browserDeps: Deps = {
  reload: () => window.location.reload(),
  assign: href => window.location.assign(href),
};
const attemptedDocuments = new WeakSet<Document>();

/** One controller per root document. */
export function createHappierLeadsController(deps: Deps = browserDeps) {
  const entryHref = entryHrefOf();
  isPixelSafeHome(); // Fix the homepage layout decision at document start, before any later consent change.
  // Captured before the popup's 15s timer could fire: it can never open in this document.
  const dismissedAtStart = readFlag("localStorage", LEAD_POPUP_DISMISSED_KEY);
  // The popup is either not mounted on the page at all, or was dismissed before this document began.
  const popupOff = (pathname: string, sinceStart: boolean) =>
    !shouldShowLeadPopup(pathname) || (sinceStart && readFlag("localStorage", LEAD_POPUP_DISMISSED_KEY));
  let navigated = false; // An in-app page change may leave earlier pages' data in memory.
  // Read from the document, not kept per controller: a remounted tracker must know the script is running.
  let loaded = document.getElementById(HAPPIER_LEADS_SCRIPT_ID) !== null;
  let leaving = false;
  let disposed = false;
  let consentChanged = false; // The visitor answered or changed the Marketing choice in this document.
  const markInteracted = () => { visitorInteracted = true; };
  // Typing inside an embedded tool (booking calendar) never reaches this document; focus moving into its frame does.
  const onBlur = () => { if (document.activeElement?.tagName === "IFRAME") visitorInteracted = true; };

  const blockReason = (url: URL): BlockReason | null => {
    if (!isHappierLeadsPage(url)) return "page";
    if (readFlag("sessionStorage", HAPPIER_LEADS_BLOCK_KEY)) return "tab-blocked";
    if (navigated) return "navigated";
    if (url.pathname === HAPPIER_LEADS_HOME_PATH && !isPixelSafeHome()) return "home-layout";
    if (!popupOff(url.pathname, dismissedAtStart)) return "popup";
    if (documentHasFields()) return "fields";
    if (document.querySelector(WIDGET_SELECTOR)) return "widgets";
    if (hasSensitiveStorage()) return "storage";
    return null;
  };
  const leave = (go: () => void) => {
    if (leaving) return;
    leaving = true;
    go();
  };
  const refresh = () => {
    if (disposed || leaving) return;
    if (window.location.href !== entryHref) navigated = true;
    const url = new URL(window.location.href);
    const permission = happierLeadsPermission();
    const permitted = permission === "granted";
    if (permission === "denied") clearHappierLeadsStorage();
    if (loaded) {
      if (permission === "pending") return;
      // Withdrawal, GPC, expiry, or the document stopped being clean: only a new document stops the script.
      const reason = permitted ? blockReason(url) : null;
      if (permitted && !reason) return;
      if (reason === "fields" || reason === "widgets") {
        try { window.sessionStorage.setItem(HAPPIER_LEADS_BLOCK_KEY, "1"); } catch { /* Guard re-checks after reload. */ }
      }
      leave(deps.reload);
      return;
    }
    if (!permitted || attemptedDocuments.has(document)) return;
    const reason = blockReason(url);
    if (reason === "home-layout" && consentChanged && !visitorInteracted) {
      // Yes was given on the homepage's normal layout, whose form and chat are already in this
      // document. Nothing has been typed, so start a new document in the pixel-safe layout.
      // Only a consent change in this document triggers it, so it cannot repeat.
      consentChanged = false;
      if (!readFlag("sessionStorage", HAPPIER_LEADS_BLOCK_KEY) && !hasSensitiveStorage()) leave(deps.reload);
      return;
    }
    if (reason) return;
    attemptedDocuments.add(document);
    loaded = true;
    // Official tag: <script defer fetchpriority="low" data-cfasync="false" src="...">
    const script = document.createElement("script");
    script.id = HAPPIER_LEADS_SCRIPT_ID;
    script.defer = true;
    script.setAttribute("fetchpriority", "low");
    script.setAttribute("data-cfasync", "false");
    script.src = HAPPIER_LEADS_SRC;
    document.head.appendChild(script);
  };
  const unsubscribe = onConsentChange(() => { consentChanged = true; refresh(); });
  const unsubscribePermission = onHappierLeadsPermissionChange(() => refresh());
  window.addEventListener("blur", onBlur);
  document.addEventListener("input", markInteracted, true);
  document.addEventListener("change", markInteracted, true);
  window.addEventListener("focus", refresh);
  window.addEventListener("storage", refresh);
  document.addEventListener("visibilitychange", refresh);
  // GPC has no change event; also catches consent expiry, new fields and new storage entries.
  const timer = window.setInterval(refresh, 250);
  // StrictMode replays effects synchronously; only the surviving controller may attempt a load.
  queueMicrotask(refresh);
  return {
    refresh,
    isLoaded: () => loaded,
    /**
     * Returns true when the in-app page change must be cancelled because a full page load replaces it:
     * always after the script loaded here, and when entering a page where it may load.
     */
    beforeNavigate(href: string): boolean {
      if (disposed) return false;
      if (leaving) return true;
      const target = new URL(href, window.location.origin);
      if (target.href === window.location.href) {
        // Back/forward has already changed the address: reload it as a new document.
        if (loaded && target.href !== entryHref) leave(deps.reload);
        return false;
      }
      const entering = canLoadHappierLeads(target) && popupOff(target.pathname, true) &&
        !readFlag("sessionStorage", HAPPIER_LEADS_BLOCK_KEY);
      if (!loaded && !entering) return false;
      leave(() => deps.assign(target.href));
      return true;
    },
    dispose() {
      disposed = true;
      unsubscribe();
      unsubscribePermission();
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("input", markInteracted, true);
      document.removeEventListener("change", markInteracted, true);
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", refresh);
      document.removeEventListener("visibilitychange", refresh);
    },
  };
}
