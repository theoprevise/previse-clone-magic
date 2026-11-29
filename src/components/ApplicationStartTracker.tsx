import { useEffect } from 'react';
import { trackEvent } from '@/lib/tracking';

/** Sends one `begin_application` event per click on any link to the external application. */
export default function ApplicationStartTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href*="my1003app.com"]');
      if (!link) return;
      void trackEvent('begin_application', { params: { page_path: window.location.pathname } });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  return null;
}
