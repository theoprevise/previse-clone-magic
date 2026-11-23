import { describe, expect, it } from "vitest";
import { formatUSPhoneInput, normalizeUSPhone } from "@/lib/us-phone";

describe("US-only lead phone numbers", () => {
  it("accepts a 10-digit US number and stores it as +1", () => {
    expect(normalizeUSPhone("(717) 819-5196")).toBe("+17178195196");
  });
  it("accepts a US number entered with a leading 1 or +1", () => {
    expect(normalizeUSPhone("1-646-915-7128")).toBe("+16469157128");
    expect(normalizeUSPhone("+1 646 915 7128")).toBe("+16469157128");
  });
  it("rejects Nigerian numbers seen in recent leads", () => {
    expect(normalizeUSPhone("2348036931503")).toBeNull();
    expect(normalizeUSPhone("+2349021319587")).toBeNull();
    expect(normalizeUSPhone("08034541971")).toBeNull();
  });
  it("rejects Canadian and Caribbean area codes", () => {
    expect(normalizeUSPhone("416-555-2368")).toBeNull();
    expect(normalizeUSPhone("876-555-2368")).toBeNull();
  });
  it("rejects impossible US numbers", () => {
    expect(normalizeUSPhone("123-456-7890")).toBeNull();
    expect(normalizeUSPhone("555-1234")).toBeNull();
    expect(normalizeUSPhone("222-222-2222")).toBeNull();
  });
  it("formats digits as the visitor types", () => {
    expect(formatUSPhoneInput("7178195196")).toBe("(717) 819-5196");
    expect(formatUSPhoneInput("71781")).toBe("(717) 81");
  });
});

describe("typing a foreign number", () => {
  it("is not trimmed into a US-looking number", () => {
    const typed = formatUSPhoneInput("+2348036931503");
    expect(normalizeUSPhone(typed)).toBeNull();
    expect(normalizeUSPhone(formatUSPhoneInput("2348036931503"))).toBeNull();
  });
});
