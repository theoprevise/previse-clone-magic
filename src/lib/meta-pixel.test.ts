import { describe, expect, it, vi } from 'vitest';
import { META_PIXEL_ID, META_PIXEL_SCRIPT } from './meta-pixel';
function setup(path = '/', choice: string | null = 'granted', gpc = false, host = 'previsemortgage.com') {
  const url = new URL(`https://${host}${path}`);
  const listeners: Record<string, () => void> = {};
  const append = vi.fn();
  const store: Record<string, string> = {};
  if (choice) store['cookie_consent_advertising'] = JSON.stringify({ choice, at: Date.now() });
  const w: any = { location: url, navigator: { globalPrivacyControl: gpc }, localStorage: { getItem: (k: string) => store[k] ?? null }, addEventListener: (k: string, cb: () => void) => { listeners[k] = cb; }, setInterval: (cb: () => void) => { listeners['tick'] = cb; } };
  const d = { readyState: 'complete', head: { appendChild: append }, createElement: () => ({}) };
  new Function('window', 'document', META_PIXEL_SCRIPT)(w, d);
  return { w, append, listeners, store, d };
}
describe('Meta shared head pixel', () => {
  it('uses requested ID, async SDK and one initial PageView', () => {
    const x = setup();
    expect(x.append).toHaveBeenCalledTimes(1);
    expect(x.append.mock.calls[0]?.[0]).toMatchObject({ async: true, src: 'https://connect.facebook.net/en_US/fbevents.js' });
    expect(x.w.fbq.queue.map((a: IArguments) => Array.from(a))).toContainEqual(['init', META_PIXEL_ID, {}, { agent: 'lovable' }]);
    expect(x.w.fbq.queue.map((a: IArguments) => Array.from(a))).toContainEqual(['set', 'autoConfig', false, META_PIXEL_ID]);
    x.listeners['tick']?.();
    new Function('window', 'document', META_PIXEL_SCRIPT)(x.w, x.d);
    expect(x.append).toHaveBeenCalledTimes(1);
    expect(x.w.fbq.queue.filter((a: IArguments) => a[0] === 'track')).toHaveLength(1);
  });
  it.each([null, 'denied'])('does not load with %s Marketing choice', (choice) => { expect(setup('/', choice).append).not.toHaveBeenCalled(); });
  it('GPC overrides Marketing on', () => { expect(setup('/', 'granted', true).append).not.toHaveBeenCalled(); });
  it.each(['/admin', '/admin-login', '/application', '/get-in-touch', '/schedule', '/social-thank-you', '/mortgage-calculator', '/?email=test', '/#form'])('does not load on %s', (path) => { expect(setup(path).append).not.toHaveBeenCalled(); });
  it('does not load in preview', () => { expect(setup('/', 'granted', false, 'localhost').append).not.toHaveBeenCalled(); });
  it('starts after a grant and revokes on withdrawal', () => {
    const x = setup('/', null);
    x.store['cookie_consent_advertising'] = JSON.stringify({ choice: 'granted', at: Date.now() });
    x.listeners['consent-change']?.();
    expect(x.append).toHaveBeenCalledTimes(1);
    x.store['cookie_consent_advertising'] = JSON.stringify({ choice: 'denied', at: Date.now() });
    x.listeners['consent-change']?.();
    expect(Array.from(x.w.fbq.queue.at(-1))).toEqual(['consent', 'revoke']);
  });
  it('tracks a public SPA destination once and revokes on excluded navigation', () => {
    const x = setup(); x.w.location = new URL('https://previsemortgage.com/learn'); x.listeners['tick']?.(); x.listeners['tick']?.();
    expect(x.w.fbq.queue.filter((a: IArguments) => a[0] === 'track')).toHaveLength(2);
    x.w.location = new URL('https://previsemortgage.com/admin'); x.listeners['tick']?.();
    expect(Array.from(x.w.fbq.queue.at(-1))).toEqual(['consent', 'revoke']);
  });
});
