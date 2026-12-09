const PAGES_WITH_FORMS = [
  "/", "/open-house", "/events", "/youtube", "/social",
  "/homebuyer-guide", "/offer", "/lp", "/pre-qualify", "/first-time-homebuyer", "/schedule",
  "/refinance", "/va-loans", "/fha-loans", "/conventional-loans", "/usda-loans", "/dscr-loans",
  "/colorado-dscr-loans", "/dscr-loan-guide", "/investors", "/mortgage-calculator", "/ai-readiness",
  "/pennsylvania-mortgage", "/mortgage-lender-york-pa", "/mortgage-lender-harrisburg-pa",
  "/real-estate-investment-loans", "/dscr-loans-colorado", "/dscr-loans-florida", "/dscr-loans-maryland",
];

/**
 * The timed lead-capture popup is for prospective borrowers only. It must never
 * appear on staff/admin screens, and it stays hidden on public pages that
 * already carry an inquiry form so visitors are not asked twice.
 */
export function shouldShowLeadPopup(pathname: string): boolean {
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return false;
  if (pathname === "/admin-login") return false;
  if (PAGES_WITH_FORMS.includes(pathname)) return false;
  if (pathname.includes("thank-you")) return false;
  if (pathname.includes("-print")) return false;
  if (pathname.startsWith("/application")) return false;
  return true;
}
