import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { saveChoices } from "./consent";
import { LEADPOST_PATHS } from "./leadpost";
import { canLoadHappierLeads, isHappierLeadsPage } from "./happierleads";

const ID = "iframe#happierleads-isolated-pixel";

function withLocation<T>(href: string, run: () => T | Promise<T>) {
  const original = window.location;
  Object.defineProperty(window, "location", { configurable: true, value: new URL(href) });
  return Promise.resolve(run()).finally(() =>
    Object.defineProperty(window, "location", { configurable: true, value: original }));
}

describe("Happier Leads page and consent rules", () => {
  beforeEach(() => {
    localStorage.clear();
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: false });
  });
  it.each(LEADPOST_PATHS)("allows the public marketing page %s on both production hosts", path => {
    expect(isHappierLeadsPage(new URL(path, "https://previsemortgage.com"))).toBe(true);
    expect(isHappierLeadsPage(new URL(path, "https://www.previsemortgage.com"))).toBe(true);
  });
  it.each([
    "/application", "/application/dscr", "/portal", "/account", "/auth", "/admin", "/admin/leads",
    "/admin-login", "/reset-password", "/thank-you", "/dscr-loan-guide-thank-you",
    "/mortgage-calculator", "/colorado-dscr-loans", "/pre-qualify", "/happierleads-pixel.html",
  ])("excludes %s", path => {
    expect(isHappierLeadsPage(new URL(path, "https://previsemortgage.com"))).toBe(false);
  });
  it.each([
    "https://previsemortgage.com/?email=borrower@example.com", "https://previsemortgage.com/dscr-loans#deal-review",
    "http://previsemortgage.com/", "http://localhost:8080/", "https://previse-clone-magic.lovable.app/",
    "https://id-preview--example.lovable.app/", "https://previsemortgage.com.evil.example/",
  ])("rejects sensitive or non-production URL %s", href => {
    expect(isHappierLeadsPage(new URL(href))).toBe(false);
  });
  it("requires an explicit Marketing grant and honors withdrawal", () => {
    const url = new URL("https://previsemortgage.com/");
    expect(canLoadHappierLeads(url)).toBe(false);
    saveChoices({ analytics: "granted", advertising: "denied" });
    expect(canLoadHappierLeads(url)).toBe(false);
    saveChoices({ advertising: "granted" });
    expect(canLoadHappierLeads(url)).toBe(true);
    saveChoices({ advertising: "denied" });
    expect(canLoadHappierLeads(url)).toBe(false);
  });
  it("Global Privacy Control overrides a grant", () => {
    saveChoices({ advertising: "granted" });
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true });
    expect(canLoadHappierLeads(new URL("https://previsemortgage.com/"))).toBe(false);
  });
  it("helper document loads only the official script, with its attributes, and fails closed", () => {
    const html = readFileSync("public/happierleads-pixel.html", "utf8");
    expect(html).toContain("script.src = 'https://rest.happierleads.com/v3/script?clientId=5NVZJhwX2M22qEzqkHbBMo';");
    expect(html.match(/\.src = /g)).toHaveLength(1);
    expect(html).toContain("script.defer = true;");
    expect(html).toContain("script.setAttribute('fetchpriority', 'low');");
    expect(html).toContain("script.setAttribute('data-cfasync', 'false');");
    expect(html).toContain('name="robots" content="noindex, nofollow"');
    expect(html).toContain('name="referrer" content="no-referrer"');
    expect(html).toContain("event.source !== window.parent");
    expect(html).toContain("void window.parent.document; return;");
  });
});

describe("Happier Leads isolated lifecycle", () => {
  let controller: ReturnType<typeof import("./happierleads")["createHappierLeadsController"]> | undefined;
  beforeEach(() => {
    localStorage.clear(); vi.resetModules(); vi.useFakeTimers();
    document.querySelectorAll("iframe").forEach(f => f.remove());
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: false });
  });
  afterEach(() => { controller?.dispose(); controller = undefined; vi.restoreAllMocks(); vi.useRealTimers(); });

  it("loads once, in an opaque sandbox, and is destroyed before navigation to an excluded page", async () => {
    const module = await import("./happierleads");
    await withLocation("https://previsemortgage.com/", () => {
      saveChoices({ advertising: "granted" });
      controller = module.createHappierLeadsController();
      controller.refresh();
      controller.refresh();
      const frame = document.querySelector(ID);
      expect(document.querySelectorAll(ID)).toHaveLength(1);
      expect(frame?.getAttribute("sandbox")).toBe("allow-scripts");
      expect(frame?.getAttribute("referrerpolicy")).toBe("no-referrer");
      expect(frame?.getAttribute("src")).toBe("/happierleads-pixel.html");
      controller.beforeNavigate("/dscr-loans");
      expect(frame?.isConnected).toBe(true);
      controller.beforeNavigate("/admin");
      expect(frame?.isConnected).toBe(false);
      controller.refresh();
      expect(document.querySelector(ID)).toBeNull();
    });
  });
  it("removes the frame immediately when Marketing is turned off", async () => {
    const module = await import("./happierleads");
    await withLocation("https://previsemortgage.com/", async () => {
      saveChoices({ advertising: "granted" });
      controller = module.createHappierLeadsController();
      await Promise.resolve();
      expect(document.querySelector(ID)).not.toBeNull();
      saveChoices({ advertising: "denied" });
      expect(document.querySelector(ID)).toBeNull();
    });
  });
  it("never creates a frame without permission, on an excluded page, or twice after a remount", async () => {
    const module = await import("./happierleads");
    await withLocation("https://previsemortgage.com/", async () => {
      controller = module.createHappierLeadsController();
      await Promise.resolve();
      expect(document.querySelector(ID)).toBeNull();
      controller.dispose();
    });
    await withLocation("https://previsemortgage.com/admin", async () => {
      saveChoices({ advertising: "granted" });
      controller = module.createHappierLeadsController();
      await Promise.resolve();
      expect(document.querySelector(ID)).toBeNull();
      controller.dispose();
    });
    await withLocation("https://previsemortgage.com/", async () => {
      const replayed = module.createHappierLeadsController();
      replayed.dispose();
      controller = module.createHappierLeadsController();
      await Promise.resolve();
      controller.refresh();
      expect(document.querySelectorAll(ID)).toHaveLength(1);
    });
  });
  it("leaves the LeadPost frame alone", async () => {
    const module = await import("./happierleads");
    const leadpost = await import("./leadpost");
    await withLocation("https://previsemortgage.com/", async () => {
      saveChoices({ advertising: "granted" });
      const other = leadpost.createLeadPostController();
      controller = module.createHappierLeadsController();
      await Promise.resolve();
      expect(document.querySelectorAll("iframe#leadpost-isolated-pixel")).toHaveLength(1);
      expect(document.querySelectorAll(ID)).toHaveLength(1);
      other.dispose();
    });
  });
});
