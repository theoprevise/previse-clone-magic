import { beforeEach, describe, expect, it } from "vitest";
import { saveChoices } from "./consent";
import { canLoadRB2B } from "./rb2b-consent";

describe("RB2B marketing permission", () => {
  beforeEach(() => {
    localStorage.clear();
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: false });
  });
  it("does not load without explicit marketing consent", async () => {
    expect(await canLoadRB2B()).toBe(false);
  });
  it("analytics acceptance does not allow visitor identification", async () => {
    saveChoices({ analytics: "granted", advertising: "denied" });
    expect(await canLoadRB2B()).toBe(false);
  });
  it("allows marketing acceptance and blocks it after withdrawal", async () => {
    saveChoices({ advertising: "granted" });
    expect(await canLoadRB2B()).toBe(true);
    saveChoices({ advertising: "denied" });
    expect(await canLoadRB2B()).toBe(false);
  });
  it("privacy control overrides a saved acceptance", async () => {
    saveChoices({ advertising: "granted" });
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true });
    expect(await canLoadRB2B()).toBe(false);
  });
});