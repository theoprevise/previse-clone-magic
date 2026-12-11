import { describe, it, expect } from "vitest";
import { canonicalHostRedirect } from "../server";

const loc = (u: string) => canonicalHostRedirect(new Request(u));
describe("canonical redirects", () => {
  it("301s trailing slash to slashless", () => {
    const r = loc("https://previsemortgage.com/dscr-loans/?a=1")!;
    expect(r.status).toBe(301);
    expect(r.headers.get("location")).toBe("https://previsemortgage.com/dscr-loans?a=1");
  });
  it("301s www + slash in one hop", () => {
    expect(loc("https://www.previsemortgage.com/learn/")!.headers.get("location")).toBe("https://previsemortgage.com/learn");
  });
  it("leaves home and normal pages alone", () => {
    expect(loc("https://previsemortgage.com/")).toBeUndefined();
    expect(loc("https://previsemortgage.com/dscr-loans")).toBeUndefined();
  });
});
