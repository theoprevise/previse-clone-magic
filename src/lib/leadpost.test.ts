import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { saveChoices } from "./consent";
import { LEADPOST_PATHS, canLoadLeadPost, isLeadPostPage } from "./leadpost";

describe("LeadPost privacy policy", () => {
  beforeEach(() => {
    localStorage.clear();
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: false });
  });
  it.each(LEADPOST_PATHS)("allows only the exact informational path %s", path => {
    expect(isLeadPostPage(new URL(path, "https://previsemortgage.com"))).toBe(true);
    expect(isLeadPostPage(new URL(path, "https://www.previsemortgage.com"))).toBe(true);
  });
  it.each([
    "/application/dscr", "/application", "/portal", "/account", "/admin", "/admin/leads",
    "/admin-login", "/reset-password", "/thank-you", "/dscr-loan-guide-thank-you",
    "/mortgage-calculator", "/colorado-dscr-loans", "/colorado-dscr.html", "/pre-qualify",
    "/dscr-loans/", "/dscr-loans/private", "/learn/unknown", "/contact", "/fha-loans",
  ])("excludes %s", path => {
    expect(isLeadPostPage(new URL(path, "https://previsemortgage.com"))).toBe(false);
  });
  it.each([
    "https://previsemortgage.com/?email=borrower@example.com", "https://previsemortgage.com/dscr-loans#deal-review",
    "https://previsemortgage.com/dscr-loans#calculator", "http://previsemortgage.com/",
    "https://previsemortgage.com:8443/", "http://localhost:8080/",
    "https://previse-clone-magic.lovable.app/", "https://id-preview--example.lovable.app/",
    "https://previsemortgage.com.evil.example/",
  ])("rejects unclean or non-production URL %s", href => {
    expect(isLeadPostPage(new URL(href))).toBe(false);
  });
  it("requires explicit advertising acceptance, never analytics or implied permission", () => {
    const url = new URL("https://previsemortgage.com/");
    expect(canLoadLeadPost(url)).toBe(false);
    saveChoices({ analytics: "granted", advertising: "denied" });
    expect(canLoadLeadPost(url)).toBe(false);
    saveChoices({ advertising: "granted" });
    expect(canLoadLeadPost(url)).toBe(true);
    saveChoices({ advertising: "denied" });
    expect(canLoadLeadPost(url)).toBe(false);
  });
  it("GPC overrides advertising grant", () => {
    saveChoices({ advertising: "granted" });
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true });
    expect(canLoadLeadPost(new URL("https://previsemortgage.com/"))).toBe(false);
  });
  it("expired advertising grant is not permission", () => {
    localStorage.setItem("cookie_consent_advertising", JSON.stringify({ choice: "granted", at: Date.now() - 366 * 86400000 }));
    expect(canLoadLeadPost(new URL("https://previsemortgage.com/"))).toBe(false);
  });
  it("uses a standalone non-indexed document without parent URL/data or a referrer", () => {
    const html = readFileSync("public/leadpost-pixel.html", "utf8");
    expect(html).toContain('name="referrer" content="no-referrer"');
    expect(html).toContain('name="robots" content="noindex, nofollow"');
    expect(html).toContain("window.rdcndbg = false;");
    expect(html).toContain("script.async = true;");
    expect(html).toContain("script.src = 'https://rdcdn.com/rtjs?aid=36823';");
    expect(html).toContain("event.source !== window.parent");
    expect(html).toContain("void window.parent.document; return;");
  });
});

describe("LeadPost isolated lifecycle", () => {
  let controller: ReturnType<typeof import("./leadpost")["createLeadPostController"]> | undefined;
  beforeEach(() => {
    localStorage.clear(); vi.resetModules(); vi.useFakeTimers();
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: false });
  });
  afterEach(() => { controller?.dispose(); controller = undefined; vi.restoreAllMocks(); vi.useRealTimers(); });
  it("loads once and destroys the entire context before excluded navigation; never restarts", async () => {
    const module = await import("./leadpost");
    const original = window.location;
    const location = new URL("https://previsemortgage.com/");
    Object.defineProperty(window, "location", { configurable: true, value: location });
    try {
      saveChoices({ advertising: "granted" });
      controller = module.createLeadPostController();
      controller.refresh();
      const frame = document.querySelector("iframe#leadpost-isolated-pixel");
      expect(frame).not.toBeNull();
      expect(frame?.getAttribute("sandbox")).toBe("allow-scripts");
      expect(frame?.getAttribute("referrerpolicy")).toBe("no-referrer");
      expect(frame?.getAttribute("src")).toBe("/leadpost-pixel.html");
      expect(document.querySelectorAll("iframe#leadpost-isolated-pixel")).toHaveLength(1);
      controller.beforeNavigate("/mortgage-calculator");
      expect(frame?.isConnected).toBe(false);
      controller.refresh();
      expect(document.querySelector("iframe#leadpost-isolated-pixel")).toBeNull();
      controller.dispose();
      controller = module.createLeadPostController();
      expect(document.querySelector("iframe#leadpost-isolated-pixel")).toBeNull();
    } finally { Object.defineProperty(window, "location", { configurable: true, value: original }); }
  });
  it("removes an active frame immediately on withdrawal", async () => {
    const module = await import("./leadpost");
    const original = window.location;
    Object.defineProperty(window, "location", { configurable: true, value: new URL("https://previsemortgage.com/") });
    try {
      saveChoices({ advertising: "granted" });
      controller = module.createLeadPostController();
      await Promise.resolve();
      expect(document.querySelector("iframe#leadpost-isolated-pixel")).not.toBeNull();
      saveChoices({ advertising: "denied" });
      expect(document.querySelector("iframe#leadpost-isolated-pixel")).toBeNull();
    } finally { Object.defineProperty(window, "location", { configurable: true, value: original }); }
  });
  it("survives StrictMode replay without duplicate installation", async () => {
    const module = await import("./leadpost");
    const original = window.location;
    Object.defineProperty(window, "location", { configurable: true, value: new URL("https://previsemortgage.com/") });
    try {
      saveChoices({ advertising: "granted" });
      const replayed = module.createLeadPostController();
      replayed.dispose();
      controller = module.createLeadPostController();
      await Promise.resolve();
      expect(document.querySelectorAll("#leadpost-isolated-pixel")).toHaveLength(1);
      controller.refresh();
      expect(document.querySelectorAll("#leadpost-isolated-pixel")).toHaveLength(1);
    } finally { Object.defineProperty(window, "location", { configurable: true, value: original }); }
  });
  it("withdrawal during pending frame load prevents the initialization message", async () => {
    const module = await import("./leadpost");
    const original = window.location;
    Object.defineProperty(window, "location", { configurable: true, value: new URL("https://previsemortgage.com/") });
    try {
      saveChoices({ advertising: "granted" });
      controller = module.createLeadPostController();
      await Promise.resolve();
      const frame = document.querySelector<HTMLIFrameElement>("#leadpost-isolated-pixel");
      expect(frame).not.toBeNull();
      const send = vi.fn();
      Object.defineProperty(frame, "contentWindow", { configurable: true, value: { postMessage: send } });
      saveChoices({ advertising: "denied" });
      frame?.dispatchEvent(new Event("load"));
      expect(send).not.toHaveBeenCalled();
      expect(frame?.isConnected).toBe(false);
    } finally { Object.defineProperty(window, "location", { configurable: true, value: original }); }
  });
  it.each(["storage", "gpc"])("destroys an active context on %s revocation", async source => {
    const module = await import("./leadpost");
    const original = window.location;
    Object.defineProperty(window, "location", { configurable: true, value: new URL("https://previsemortgage.com/") });
    try {
      saveChoices({ advertising: "granted" });
      controller = module.createLeadPostController();
      await Promise.resolve();
      expect(document.querySelector("#leadpost-isolated-pixel")).not.toBeNull();
      if (source === "storage") {
        localStorage.setItem("cookie_consent_advertising", JSON.stringify({ choice: "denied", at: Date.now() }));
        window.dispatchEvent(new StorageEvent("storage", { key: "cookie_consent_advertising" }));
      } else {
        Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true });
        vi.advanceTimersByTime(250);
      }
      expect(document.querySelector("#leadpost-isolated-pixel")).toBeNull();
    } finally { Object.defineProperty(window, "location", { configurable: true, value: original }); }
  });
});