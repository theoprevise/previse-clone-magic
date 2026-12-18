import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { saveChoices } from "./consent";
import { LEADPOST_PATHS } from "./leadpost";
import { PAGES_WITH_FORMS, PAGES_WITHOUT_POPUP, shouldShowLeadPopup } from "./lead-popup-visibility";
import {
  HAPPIER_LEADS_BLOCK_KEY, HAPPIER_LEADS_HOME_PATH, HAPPIER_LEADS_PATHS, HAPPIER_LEADS_SCRIPT_ID, HAPPIER_LEADS_SRC, LEAD_POPUP_DISMISSED_KEY,
  canLoadHappierLeads, clearHappierLeadsStorage, documentHasFields, hasSensitiveStorage, isHappierLeadsPage,
} from "./happierleads";

const SCRIPT = `script#${HAPPIER_LEADS_SCRIPT_ID}`;
const PAGE = "https://previsemortgage.com/learn/llc-investment-property-loans";
const CLEAN_PAGE = "https://previsemortgage.com/learn/dscr-cash-out-refinance";

function withLocation<T>(href: string, run: () => T | Promise<T>) {
  const original = window.location;
  Object.defineProperty(window, "location", { configurable: true, value: new URL(href) });
  return Promise.resolve(run()).finally(() =>
    Object.defineProperty(window, "location", { configurable: true, value: original }));
}
function clearCookies() {
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0]?.trim();
    if (name) document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  }
}
function reset() {
  localStorage.clear(); sessionStorage.clear(); clearCookies();
  document.head.querySelectorAll("script").forEach(s => s.remove());
  document.body.innerHTML = "";
  Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: false });
}

describe("Happier Leads page and consent rules", () => {
  beforeEach(reset);
  it("allows exactly the homepage and the five guide pages", () => {
    expect(HAPPIER_LEADS_HOME_PATH).toBe("/");
    expect([...HAPPIER_LEADS_PATHS]).toEqual(["/", "/learn", "/learn/what-is-a-dscr-loan-pennsylvania",
      "/learn/delayed-financing-investment-property", "/learn/dscr-cash-out-refinance", "/learn/llc-investment-property-loans"]);
  });
  it.each(HAPPIER_LEADS_PATHS)("allows the reviewed page %s on both production hosts", path => {
    expect(isHappierLeadsPage(new URL(path, "https://previsemortgage.com"))).toBe(true);
    expect(isHappierLeadsPage(new URL(path, "https://www.previsemortgage.com"))).toBe(true);
  });
  it("lists only LeadPost-reviewed pages that carry no inquiry form of their own", () => {
    for (const path of HAPPIER_LEADS_PATHS) {
      expect(LEADPOST_PATHS as readonly string[]).toContain(path);
      // The homepage keeps its form for everyone else; it is allowed only in its pixel-safe layout.
      if (path !== HAPPIER_LEADS_HOME_PATH) expect(PAGES_WITH_FORMS).not.toContain(path);
    }
  });
  it.each([
    "/get-in-touch", "/loan-finder", "/schedule", "/dscr-loans", "/investors", "/real-estate-investment-loans",
    "/dscr-loans-colorado", "/dscr-loans-florida", "/dscr-loans-maryland",
    "/application", "/application/dscr", "/portal", "/account", "/auth", "/admin", "/admin/leads",
    "/admin-login", "/reset-password", "/thank-you", "/dscr-loan-guide-thank-you",
    "/mortgage-calculator", "/colorado-dscr-loans", "/pre-qualify", "/fha-loans", "/learn/unreviewed-guide",
  ])("excludes %s", path => {
    expect(isHappierLeadsPage(new URL(path, "https://previsemortgage.com"))).toBe(false);
  });
  it.each([
    "https://previsemortgage.com/learn?email=borrower@example.com", "https://previsemortgage.com/learn#faq",
    "http://previsemortgage.com/learn", "http://localhost:8080/learn", "https://previse-clone-magic.lovable.app/learn",
    "https://id-preview--example.lovable.app/learn", "https://previsemortgage.com.evil.example/learn",
  ])("rejects sensitive or non-production URL %s", href => {
    expect(isHappierLeadsPage(new URL(href))).toBe(false);
  });
  it("requires an explicit Marketing grant and honors withdrawal", () => {
    const url = new URL(PAGE);
    expect(canLoadHappierLeads(url)).toBe(false);
    saveChoices({ analytics: "granted", advertising: "denied" });
    expect(canLoadHappierLeads(url)).toBe(false);
    saveChoices({ advertising: "granted" });
    expect(canLoadHappierLeads(url)).toBe(true);
    saveChoices({ advertising: "denied" });
    expect(canLoadHappierLeads(url)).toBe(false);
  });
  it("Global Privacy Control overrides a grant, and a grant expires after a year", () => {
    saveChoices({ advertising: "granted" });
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true });
    expect(canLoadHappierLeads(new URL(PAGE))).toBe(false);
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: false });
    localStorage.setItem("cookie_consent_advertising", JSON.stringify({ choice: "granted", at: Date.now() - 366 * 86_400_000 }));
    expect(canLoadHappierLeads(new URL(PAGE))).toBe(false);
  });
  it("the sandboxed helper is gone and the popup key matches the inquiry popup", () => {
    expect(existsSync("public/happierleads-pixel.html")).toBe(false);
    const popup = readFileSync("src/components/LeadCapturePopup.tsx", "utf8");
    expect(popup).toContain(`const STORAGE_KEY = "${LEAD_POPUP_DISMISSED_KEY}";`);
    expect(popup).toContain("if (dismissed) return;");
  });
});

describe("Happier Leads clean-document guards", () => {
  beforeEach(reset);
  it.each([
    "<form></form>", "<input type='text'>", "<textarea></textarea>", "<select></select>",
    "<div role='dialog'></div>", "<dialog></dialog>", "<div contenteditable='true'></div>",
  ])("detects %s as a field", html => {
    expect(documentHasFields()).toBe(false);
    document.body.innerHTML = `<main><p>Guide</p>${html}</main>`;
    expect(documentHasFields()).toBe(true);
  });
  it("treats our own consent records and analytics cookies as clean", () => {
    saveChoices({ analytics: "granted", advertising: "granted" });
    localStorage.setItem(LEAD_POPUP_DISMISSED_KEY, "true");
    localStorage.setItem("rb2b_consent_acceptance", JSON.stringify({ marketing: true, timestamp: new Date().toISOString(), purpose: "visitor identification and email marketing" }));
    sessionStorage.setItem("pm_session_id", "1797612345");
    document.cookie = "_ga=GA1.1.123456789.1797612345; path=/";
    localStorage.setItem("hl_last_sent_email", "m1a2b3c");
    expect(hasSensitiveStorage()).toBe(false);
  });
  it.each([
    ["local", "sb-cufykawssrjdftlffuod-auth-token", "{}"],
    ["local", "draft", "jane.borrower@example.com"],
    ["local", "draft", "jane%40example.com"],
    ["session", "note", "call (717) 555-0142"],
    ["session", "note", "+17175550142"],
    ["local", "blob", "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTYifQ.signature"],
    ["local", "current_user", "1"],
    ["cookie", "contact", "jane@example.com"],
  ])("flags %s storage %s", (where, key, value) => {
    if (where === "cookie") document.cookie = `${key}=${value}; path=/`;
    else (where === "local" ? localStorage : sessionStorage).setItem(key, value);
    expect(hasSensitiveStorage()).toBe(true);
  });
  it("clears only Happier Leads entries", () => {
    for (const key of ["hl_lead_id", "hl_pq", "hl_last_sent_email", "changed_email_b", "activeTabId", "lastTimeSentToServer"]) localStorage.setItem(key, "x");
    sessionStorage.setItem("hl_rec_cfg", "x"); sessionStorage.setItem("hl_pcap_abc", "1");
    document.cookie = "hl_ad=x; path=/"; document.cookie = "_ga=GA1.1.1.2; path=/";
    localStorage.setItem("rb2b_consent_acceptance", "kept"); sessionStorage.setItem("pm_session_id", "kept");
    saveChoices({ advertising: "granted" });
    clearHappierLeadsStorage();
    expect(Object.keys(localStorage).sort()).toEqual(["cookie_consent_advertising", "rb2b_consent_acceptance"]);
    expect(Object.keys(sessionStorage)).toEqual(["pm_session_id"]);
    expect(document.cookie).toBe("_ga=GA1.1.1.2");
  });
});

describe("Happier Leads direct lifecycle", () => {
  type Module = typeof import("./happierleads");
  let controller: ReturnType<Module["createHappierLeadsController"]> | undefined;
  let module: Module;
  const deps = { reload: vi.fn(), assign: vi.fn() };
  const ready = () => { saveChoices({ advertising: "granted" }); localStorage.setItem(LEAD_POPUP_DISMISSED_KEY, "true"); };
  const start = () => { controller = module.createHappierLeadsController(deps); controller.refresh(); return controller; };
  beforeEach(async () => {
    reset(); vi.resetModules(); vi.useFakeTimers(); deps.reload.mockClear(); deps.assign.mockClear();
    module = await import("./happierleads");
  });
  afterEach(() => { controller?.dispose(); controller = undefined; vi.useRealTimers(); });

  it("loads the official script once, directly, with its attributes and no frame", () => withLocation(PAGE, () => {
    ready();
    const c = start(); c.refresh(); vi.advanceTimersByTime(1000);
    const scripts = document.querySelectorAll<HTMLScriptElement>(SCRIPT);
    expect(scripts).toHaveLength(1);
    expect(scripts[0]?.src).toBe(HAPPIER_LEADS_SRC);
    expect(scripts[0]?.defer).toBe(true);
    expect(scripts[0]?.getAttribute("fetchpriority")).toBe("low");
    expect(scripts[0]?.getAttribute("data-cfasync")).toBe("false");
    expect(document.querySelector("iframe")).toBeNull();
    expect(deps.reload).not.toHaveBeenCalled();
    // A remounted controller in the same document never loads a second copy.
    c.dispose(); start();
    expect(document.querySelectorAll(SCRIPT)).toHaveLength(1);
  }));

  it.each([
    ["no Marketing answer", () => localStorage.setItem(LEAD_POPUP_DISMISSED_KEY, "true")],
    ["Marketing denied", () => { ready(); saveChoices({ advertising: "denied" }); }],
    ["Global Privacy Control", () => { ready(); Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true }); }],
    ["expired permission", () => { ready(); localStorage.setItem("cookie_consent_advertising", JSON.stringify({ choice: "granted", at: Date.now() - 366 * 86_400_000 })); }],
    ["the timed inquiry popup can still open", () => saveChoices({ advertising: "granted" })],
    ["a form in the page", () => { ready(); document.body.innerHTML = "<form><input name='email'></form>"; }],
    ["an open dialog", () => { ready(); document.body.innerHTML = "<div role='dialog'></div>"; }],
    ["a staff sign-in session", () => { ready(); localStorage.setItem("sb-cufykawssrjdftlffuod-auth-token", "{}"); }],
    ["a stored email address", () => { ready(); sessionStorage.setItem("draft", "jane@example.com"); }],
    ["a tab blocked earlier", () => { ready(); sessionStorage.setItem(HAPPIER_LEADS_BLOCK_KEY, "1"); }],
  ])("fails closed with %s", (_name, arrange) => withLocation(PAGE, () => {
    arrange();
    start(); vi.advanceTimersByTime(1000);
    expect(document.querySelector(SCRIPT)).toBeNull();
    expect(deps.reload).not.toHaveBeenCalled();
  }));

  it.each(["https://previsemortgage.com/get-in-touch", "https://previsemortgage.com/dscr-loans", "https://previsemortgage.com/admin",
    `${PAGE}?email=a@b.co`, `${PAGE}#faq`, "http://localhost:8080/learn"])("never loads on %s", href => withLocation(href, () => {
    ready();
    start(); vi.advanceTimersByTime(1000);
    expect(document.querySelector(SCRIPT)).toBeNull();
  }));

  it("loads on the popup-free guide page as soon as the visitor says Yes, never before", () => withLocation(CLEAN_PAGE, () => {
    expect(PAGES_WITHOUT_POPUP).toEqual(["/learn/dscr-cash-out-refinance"]);
    expect(shouldShowLeadPopup("/learn/dscr-cash-out-refinance")).toBe(false);
    expect(shouldShowLeadPopup("/learn/llc-investment-property-loans")).toBe(true);
    start(); vi.advanceTimersByTime(1000);
    expect(document.querySelector(SCRIPT)).toBeNull();
    saveChoices({ advertising: "granted" });
    expect(document.querySelectorAll(SCRIPT)).toHaveLength(1);
  }));

  it("stays off on the popup-free page after No or with Global Privacy Control", () => withLocation(CLEAN_PAGE, () => {
    start();
    saveChoices({ advertising: "denied" });
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true });
    saveChoices({ advertising: "granted" });
    vi.advanceTimersByTime(1000);
    expect(document.querySelector(SCRIPT)).toBeNull();
  }));

  it("does not load after an in-app page change into an allowed page", () => withLocation("https://previsemortgage.com/services-faq", () => {
    ready();
    const c = start();
    Object.defineProperty(window, "location", { configurable: true, value: new URL(PAGE) });
    c.refresh();
    expect(document.querySelector(SCRIPT)).toBeNull();
  }));

  it("turns entering an allowed page into a full page load, and leaves other navigation alone", () => withLocation("https://previsemortgage.com/services-faq", () => {
    ready();
    const c = start();
    expect(c.beforeNavigate("/fha-loans")).toBe(false);
    expect(c.beforeNavigate("/learn?x=1")).toBe(false);
    expect(deps.assign).not.toHaveBeenCalled();
    expect(c.beforeNavigate("/learn")).toBe(true);
    expect(deps.assign).toHaveBeenCalledExactlyOnceWith("https://previsemortgage.com/learn");
  }));

  it("does not force full page loads without permission", () => withLocation("https://previsemortgage.com/", () => {
    localStorage.setItem(LEAD_POPUP_DISMISSED_KEY, "true");
    expect(start().beforeNavigate("/learn")).toBe(false);
    expect(deps.assign).not.toHaveBeenCalled();
  }));

  it("after loading, every page change is a full page load (no carryover)", () => withLocation(PAGE, () => {
    ready();
    const c = start();
    expect(c.isLoaded()).toBe(true);
    expect(c.beforeNavigate("/dscr-loans")).toBe(true);
    expect(deps.assign).toHaveBeenCalledExactlyOnceWith("https://previsemortgage.com/dscr-loans");
    expect(c.beforeNavigate("/admin")).toBe(true); // Still cancelled while the first load is under way.
    expect(deps.assign).toHaveBeenCalledTimes(1);
  }));

  it("a remounted tracker still treats the running script as loaded", () => withLocation(PAGE, () => {
    ready();
    start().dispose();
    const c = start();
    expect(c.isLoaded()).toBe(true);
    expect(c.beforeNavigate("/")).toBe(true);
    saveChoices({ advertising: "denied" });
    expect(deps.assign).toHaveBeenCalledTimes(1);
  }));
  it("a remounted tracker reloads when the script is running on a page that is not allowed", () => withLocation("https://previsemortgage.com/dscr-loans", () => {
    ready();
    const running = document.createElement("script"); running.id = HAPPIER_LEADS_SCRIPT_ID; document.head.appendChild(running);
    start();
    expect(deps.reload).toHaveBeenCalledTimes(1);
  }));

  it("withdrawal reloads the page and clears vendor storage", () => withLocation(PAGE, () => {
    ready();
    start();
    localStorage.setItem("hl_lead_id", "abc"); sessionStorage.setItem("hl_rec_cfg", "{}"); document.cookie = "hl_ad=x; path=/";
    saveChoices({ advertising: "denied" });
    expect(deps.reload).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem("hl_lead_id")).toBeNull();
    expect(sessionStorage.getItem("hl_rec_cfg")).toBeNull();
    expect(document.cookie).not.toContain("hl_ad");
    vi.advanceTimersByTime(1000);
    expect(deps.reload).toHaveBeenCalledTimes(1);
  }));

  it.each([
    ["Global Privacy Control turning on", () => Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true }), false],
    ["permission expiring", () => localStorage.setItem("cookie_consent_advertising", JSON.stringify({ choice: "granted", at: Date.now() - 366 * 86_400_000 })), false],
    ["a staff session appearing", () => localStorage.setItem("sb-x-auth-token", "{}"), false],
    ["a field appearing", () => { document.body.innerHTML = "<input name='phone'>"; }, true],
  ])("reloads on %s", (_name, change, blocksTab) => withLocation(PAGE, async () => {
    ready();
    start();
    change();
    // An expired answer falls back to the regional rule, which is known only after the region lookup.
    await vi.advanceTimersByTimeAsync(600);
    expect(deps.reload).toHaveBeenCalledTimes(1);
    expect(sessionStorage.getItem(HAPPIER_LEADS_BLOCK_KEY) !== null).toBe(blocksTab);
  }));

  it("clears leftover vendor storage on any page once permission is gone", () => withLocation("https://previsemortgage.com/", () => {
    localStorage.setItem("hl_lead_id", "abc");
    saveChoices({ advertising: "denied" });
    start();
    expect(localStorage.getItem("hl_lead_id")).toBeNull();
    expect(deps.reload).not.toHaveBeenCalled();
  }));

  it("leaves LeadPost's sandboxed frame alone", async () => {
    const leadpost = await import("./leadpost");
    await withLocation("https://previsemortgage.com/learn", async () => {
      ready();
      const other = leadpost.createLeadPostController();
      await Promise.resolve();
      start();
      const frame = document.querySelector("iframe#leadpost-isolated-pixel");
      expect(frame?.getAttribute("sandbox")).toBe("allow-scripts");
      expect(document.querySelectorAll(SCRIPT)).toHaveLength(1);
      other.dispose();
    });
  });
});

describe("Happier Leads on the homepage", () => {
  type Module = typeof import("./happierleads");
  let controller: ReturnType<Module["createHappierLeadsController"]> | undefined;
  let module: Module;
  const HOME = "https://previsemortgage.com/";
  const NORMAL_HOME = "<form><input name='email'></form>"; // The homepage as everyone without the pixel sees it.
  const deps = { reload: vi.fn(), assign: vi.fn() };
  const grant = () => saveChoices({ advertising: "granted" });
  const start = () => { controller = module.createHappierLeadsController(deps); controller.refresh(); return controller; };
  beforeEach(async () => {
    reset(); vi.resetModules(); vi.useFakeTimers(); deps.reload.mockClear(); deps.assign.mockClear();
    module = await import("./happierleads");
  });
  afterEach(() => { controller?.dispose(); controller = undefined; vi.useRealTimers(); });

  it.each([HOME, "https://www.previsemortgage.com/"])("a fresh visit to %s with Marketing on uses the pixel-safe layout and loads the script once", href => withLocation(href, () => {
    grant();
    expect(module.isPixelSafeHome()).toBe(true);
    const c = start(); c.refresh(); vi.advanceTimersByTime(1000);
    expect(document.querySelectorAll(SCRIPT)).toHaveLength(1);
    expect(document.querySelector<HTMLScriptElement>(SCRIPT)?.src).toBe(HAPPIER_LEADS_SRC);
    c.dispose(); start();
    expect(document.querySelectorAll(SCRIPT)).toHaveLength(1);
    expect(deps.reload).not.toHaveBeenCalled();
  }));

  it("waits until the inquiry form has left the page", () => withLocation(HOME, () => {
    grant();
    document.body.innerHTML = NORMAL_HOME;
    start(); vi.advanceTimersByTime(1000);
    expect(document.querySelector(SCRIPT)).toBeNull();
    document.body.innerHTML = "<a href='/get-in-touch'>Open the Inquiry Form</a>";
    vi.advanceTimersByTime(300);
    expect(document.querySelectorAll(SCRIPT)).toHaveLength(1);
    expect(deps.reload).not.toHaveBeenCalled();
  }));

  it.each([
    ["no Marketing answer", () => {}],
    ["Marketing No", () => saveChoices({ advertising: "denied" })],
    ["Global Privacy Control", () => { grant(); Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true }); }],
    ["a staff sign-in session", () => { grant(); localStorage.setItem("sb-cufykawssrjdftlffuod-auth-token", "{}"); }],
    ["a stored phone number", () => { grant(); localStorage.setItem("draft", "(717) 555-0100"); }],
    ["a tab blocked earlier", () => { grant(); sessionStorage.setItem(HAPPIER_LEADS_BLOCK_KEY, "1"); }],
  ])("keeps the normal homepage and never loads with %s", (_name, arrange) => withLocation(HOME, () => {
    arrange();
    expect(module.isPixelSafeHome()).toBe(false);
    start(); vi.advanceTimersByTime(1000);
    expect(document.querySelector(SCRIPT)).toBeNull();
    expect(deps.reload).not.toHaveBeenCalled();
  }));

  it.each([`${HOME}?email=a@b.co`, `${HOME}?gclid=abc`, `${HOME}#contact`, "http://localhost:8080/",
    "https://previse-clone-magic.lovable.app/"])("keeps the normal homepage at %s", href => withLocation(href, () => {
    grant();
    expect(module.isPixelSafeHome()).toBe(false);
    start(); vi.advanceTimersByTime(1000);
    expect(document.querySelector(SCRIPT)).toBeNull();
  }));

  it.each([
    ["the chat widget", "<chat-widget></chat-widget>"],
    ["the chat loader", "<script src='https://beta.leadconnectorhq.com/loader.js'></script>"],
    ["the booking calendar", "<iframe src='https://link.previsemortgage.com/widget/booking/x'></iframe>"],
  ])("never loads beside %s", (_name, html) => withLocation(HOME, () => {
    grant();
    document.body.innerHTML = html;
    start(); vi.advanceTimersByTime(1000);
    expect(document.querySelector(SCRIPT)).toBeNull();
  }));

  it("turning Marketing on while on the normal homepage starts a new page once, and never loads beside the form", () => withLocation(HOME, async () => {
    document.body.innerHTML = NORMAL_HOME;
    start(); await vi.advanceTimersByTimeAsync(1000); // Region unknown here: the normal layout is settled.
    expect(module.isPixelSafeHome()).toBe(false);
    expect(deps.reload).not.toHaveBeenCalled();
    grant();
    vi.advanceTimersByTime(1000);
    expect(deps.reload).toHaveBeenCalledTimes(1);
    expect(document.querySelector(SCRIPT)).toBeNull();
  }));

  it("Yes after the visitor typed in the form changes nothing in this page", () => withLocation(HOME, () => {
    document.body.innerHTML = NORMAL_HOME;
    start();
    document.querySelector("input")?.dispatchEvent(new Event("input", { bubbles: true }));
    grant();
    vi.advanceTimersByTime(1000);
    expect(deps.reload).not.toHaveBeenCalled();
    expect(document.querySelector(SCRIPT)).toBeNull();
  }));

  it("No on the normal homepage changes nothing", () => withLocation(HOME, () => {
    document.body.innerHTML = NORMAL_HOME;
    start();
    saveChoices({ advertising: "denied" });
    vi.advanceTimersByTime(1000);
    expect(deps.reload).not.toHaveBeenCalled();
    expect(document.querySelector(SCRIPT)).toBeNull();
  }));

  it("never loads on a homepage reached by an in-app page change", () => withLocation("https://previsemortgage.com/fha-loans", () => {
    grant();
    const c = start();
    expect(c.beforeNavigate("/")).toBe(true); // Entering the homepage becomes a full page load.
    expect(deps.assign).toHaveBeenCalledExactlyOnceWith(HOME);
    Object.defineProperty(window, "location", { configurable: true, value: new URL(HOME) });
    expect(module.isPixelSafeHome()).toBe(false);
    vi.advanceTimersByTime(1000);
    expect(document.querySelector(SCRIPT)).toBeNull();
  }));

  it("after loading, leaving for the inquiry form or any page is a full page load", () => withLocation(HOME, () => {
    grant();
    const c = start();
    expect(c.isLoaded()).toBe(true);
    expect(c.beforeNavigate("/get-in-touch")).toBe(true);
    expect(deps.assign).toHaveBeenCalledExactlyOnceWith("https://previsemortgage.com/get-in-touch");
  }));

  it.each([
    ["turning Marketing off", () => saveChoices({ advertising: "denied" })],
    ["Global Privacy Control", () => Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true })],
  ])("%s reloads the homepage and clears vendor storage", (_name, withdraw) => withLocation(HOME, () => {
    grant();
    start();
    localStorage.setItem("hl_lead_id", "abc"); document.cookie = "hl_ad=x; path=/";
    withdraw();
    vi.advanceTimersByTime(300);
    expect(deps.reload).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem("hl_lead_id")).toBeNull();
    expect(document.cookie).not.toContain("hl_ad=");
  }));

  it("a form appearing beside the loaded script reloads and blocks the tab", () => withLocation(HOME, () => {
    grant();
    start();
    document.body.innerHTML = NORMAL_HOME;
    vi.advanceTimersByTime(300);
    expect(deps.reload).toHaveBeenCalledTimes(1);
    expect(sessionStorage.getItem(HAPPIER_LEADS_BLOCK_KEY)).toBe("1");
  }));

  it("the pixel-safe layout holds no form, tool or chat, and the form lives on its own untracked page", () => {
    const read = (path: string) => readFileSync(path, "utf8");
    expect(read("src/components/HeroSection.tsx")).toContain("{formAsLink ? <HeroInquiryLink /> : <HeroLeadForm />}");
    expect(read("src/pages/Index.tsx")).toContain("{!pixelSafe && <GoHighLevelChat />}");
    expect(read("src/pages/Index.tsx")).toMatch(/pixelSafe \? \([\s\S]*HomeToolLink[\s\S]*\) : \([\s\S]*<QuickCalculatorWidget \/>\s*<LoanFinderQuiz \/>\s*<CalendlySection \/>/);
    for (const file of ["src/components/HeroInquiryLink.tsx", "src/components/HomeToolLink.tsx"]) {
      expect(read(file)).not.toMatch(/<form|<input|<Input|<textarea|<select|<Select|<iframe|Dialog|<Link/);
    }
    expect(read("src/components/HeroInquiryLink.tsx")).toContain('<a href="/get-in-touch">');
    expect(read("src/routes/get-in-touch.tsx")).toContain("<HeroLeadForm />");
    for (const path of ["/get-in-touch", "/loan-finder", "/schedule", "/mortgage-calculator"]) {
      expect(HAPPIER_LEADS_PATHS as readonly string[]).not.toContain(path);
      expect(LEADPOST_PATHS as readonly string[]).not.toContain(path);
    }
    expect(shouldShowLeadPopup("/get-in-touch")).toBe(false);
  });
});

describe("Happier Leads regional permission without a click", () => {
  type Module = typeof import("./happierleads");
  let controller: ReturnType<Module["createHappierLeadsController"]> | undefined;
  let module: Module;
  const HOME = "https://previsemortgage.com/";
  const GUIDE = "https://previsemortgage.com/learn/dscr-cash-out-refinance";
  const deps = { reload: vi.fn(), assign: vi.fn() };
  const start = () => { controller = module.createHappierLeadsController(deps); controller.refresh(); return controller; };
  /** Answers the site's region lookup: a country code, or null for a failed lookup. */
  const region = (country: string | null) => vi.stubGlobal("fetch", vi.fn(async () => country === null
    ? Promise.reject(new Error("offline"))
    : new Response(`h=previsemortgage.com\nloc=${country}\n`)));
  const settle = () => vi.advanceTimersByTimeAsync(600);
  beforeEach(async () => {
    reset(); vi.resetModules(); vi.useFakeTimers(); deps.reload.mockClear(); deps.assign.mockClear();
    module = await import("./happierleads");
  });
  afterEach(() => { controller?.dispose(); controller = undefined; vi.useRealTimers(); vi.unstubAllGlobals(); });

  it("the first cookie notice has no Yes or No, and closing it saves no answer", () => {
    const banner = readFileSync("src/components/CookieConsent.tsx", "utf8");
    expect(banner).not.toMatch(/>\s*Yes\s*<|>\s*No\s*<|allow marketing cookies/i);
    expect(banner).not.toContain("saveConsent(null");
    expect(banner).toContain("Manage");
    expect(banner).toMatch(/const dismiss = \(\) => \{\s*try \{ localStorage\.setItem\(NOTICE_DISMISSED_KEY/);
    expect(banner.slice(banner.indexOf("const dismiss"), banner.indexOf("if (!isVisible)"))).not.toMatch(/saveChoices|saveConsent/);
  });

  it.each(["US", "MX"])("loads on a guide page in %s without any click, once the region is known", country => withLocation(GUIDE, async () => {
    region(country);
    start();
    expect(module.happierLeadsPermission()).toBe("pending");
    expect(document.querySelector(SCRIPT)).toBeNull();
    await settle();
    expect(module.happierLeadsPermission()).toBe("granted");
    expect(document.querySelectorAll(SCRIPT)).toHaveLength(1);
  }));

  it.each([["Germany", "DE"], ["the United Kingdom", "GB"], ["Canada", "CA"], ["an unknown region", "XX"], ["a failed region lookup", null]])(
    "needs Marketing turned on in %s", (_name, country) => withLocation(GUIDE, async () => {
      region(country);
      start(); await settle();
      expect(module.happierLeadsPermission()).toBe("denied");
      expect(document.querySelector(SCRIPT)).toBeNull();
      saveChoices({ advertising: "granted" });
      expect(document.querySelectorAll(SCRIPT)).toHaveLength(1);
    }));

  it.each([
    ["Marketing turned off", () => saveChoices({ advertising: "denied" })],
    ["Global Privacy Control", () => Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true })],
    ["a stored email address", () => sessionStorage.setItem("draft", "jane@example.com")],
  ])("stays off in the US with %s", (_name, arrange) => withLocation(GUIDE, async () => {
    region("US"); arrange();
    start(); await settle();
    expect(document.querySelector(SCRIPT)).toBeNull();
  }));

  it("keeps the vendor's entries while the region is still unknown, and removes them once permission is refused", () => withLocation(GUIDE, async () => {
    region("DE");
    localStorage.setItem("hl_lead_id", "abc");
    start();
    expect(localStorage.getItem("hl_lead_id")).toBe("abc");
    await settle();
    expect(localStorage.getItem("hl_lead_id")).toBeNull();
  }));

  it("turning Marketing off in the US after it loaded reloads and clears vendor storage", () => withLocation(GUIDE, async () => {
    region("US");
    start(); await settle();
    localStorage.setItem("hl_lead_id", "abc");
    saveChoices({ advertising: "denied" });
    expect(deps.reload).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem("hl_lead_id")).toBeNull();
  }));

  it("the US homepage switches to the pixel-safe layout by itself and then loads once", () => withLocation(HOME, async () => {
    region("US");
    document.body.innerHTML = "<form><input name='email'></form>";
    const changed = vi.fn(() => { if (module.isPixelSafeHome()) document.body.innerHTML = "<a href='/get-in-touch'>Open</a>"; });
    module.onHappierLeadsPermissionChange(changed);
    start();
    expect(module.isPixelSafeHome()).toBe(false);
    await settle();
    expect(changed).toHaveBeenCalled();
    expect(module.isPixelSafeHome()).toBe(true);
    expect(document.querySelectorAll(SCRIPT)).toHaveLength(1);
    expect(deps.reload).not.toHaveBeenCalled();
  }));

  it.each([
    ["the visitor already typed in the form", () => { document.body.innerHTML = "<form><input name='email' value='jane'></form>"; }],
    ["the chat already started", () => { document.body.innerHTML = "<chat-widget></chat-widget>"; }],
    ["the region requires opt-in", () => region("FR")],
  ])("the homepage keeps its normal layout and never loads when %s", (_name, arrange) => withLocation(HOME, async () => {
    region("US"); arrange();
    start(); await settle();
    expect(module.isPixelSafeHome()).toBe(false);
    document.body.innerHTML = "";
    await settle();
    expect(document.querySelector(SCRIPT)).toBeNull();
    expect(deps.reload).not.toHaveBeenCalled();
  }));

  it("typing while the region is still unknown keeps the normal homepage", () => withLocation(HOME, async () => {
    region("US");
    document.body.innerHTML = "<form><input name='email'></form>";
    start();
    document.querySelector("input")?.dispatchEvent(new Event("input", { bubbles: true }));
    await settle();
    expect(module.isPixelSafeHome()).toBe(false);
    expect(document.querySelector(SCRIPT)).toBeNull();
  }));
});
