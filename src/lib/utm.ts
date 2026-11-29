// Reads UTM values from the current URL. Call only in event handlers (browser).
export function getUtmParams() {
  const p = new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search);
  return {
    utm_source: p.get('utm_source') || '',
    utm_medium: p.get('utm_medium') || '',
    utm_campaign: p.get('utm_campaign') || '',
  };
}
