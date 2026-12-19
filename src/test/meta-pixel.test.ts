import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

const root = readFileSync("src/routes/__root.tsx", "utf8");

describe("Previse Mortgage Meta Pixel account", () => {
  it("initializes the owner's corrected account once and queues PageView", () => {
    const encoded = root.match(/"children": ("!function\(f,b,e,v,n,t,s\).*?")\n/);
    expect(encoded).not.toBeNull();
    const window: Record<string, unknown> = { addEventListener: () => {} };
    window["window"] = window;
    window["document"] = { readyState: "loading" };
    runInNewContext(JSON.parse(encoded![1]!), window);
    const fbq = window["fbq"] as { queue: Array<ArrayLike<unknown>> };
    expect(fbq.queue.map((entry) => Array.from(entry))).toEqual([
      ["init", "3004947089870486"],
      ["track", "PageView"],
    ]);
  });

  it("uses the same account for the no-JavaScript fallback", () => {
    const urls = root.match(/https:\/\/www\.facebook\.com\/tr\?id=[^"\s]+/g);
    expect(urls).toEqual([
      "https://www.facebook.com/tr?id=3004947089870486&ev=PageView&noscript=1",
    ]);
  });
});