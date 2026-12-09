import { describe, expect, it } from 'vitest';
import { shouldShowLeadPopup } from '@/lib/lead-popup-visibility';

describe('lead capture popup visibility', () => {
  it('never shows on staff/admin screens', () => {
    expect(shouldShowLeadPopup('/admin')).toBe(false);
    expect(shouldShowLeadPopup('/admin-login')).toBe(false);
    expect(shouldShowLeadPopup('/admin/leads')).toBe(false);
  });

  it('shows on public pages that have no inquiry form of their own', () => {
    expect(shouldShowLeadPopup('/learn')).toBe(true);
    expect(shouldShowLeadPopup('/blog')).toBe(true);
  });

  it('stays hidden where an inquiry form is already on the page', () => {
    expect(shouldShowLeadPopup('/dscr-loans')).toBe(false);
    expect(shouldShowLeadPopup('/investors')).toBe(false);
    expect(shouldShowLeadPopup('/thank-you')).toBe(false);
  });
});

describe("state DSCR pages", () => {
  it("hide the popup because they carry a deal-review form", () => {
    for (const p of ["/dscr-loans-colorado", "/dscr-loans-florida", "/dscr-loans-maryland"]) expect(shouldShowLeadPopup(p)).toBe(false);
  });
});
