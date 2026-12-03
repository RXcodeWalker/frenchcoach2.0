import { useEffect } from 'react';

/**
 * Scrolls to the section named by the URL hash once the page has rendered.
 *
 * The shared header links to `/#faq` from every other public page. The browser
 * only scrolls to a fragment that exists when the document loads, and the
 * landing page is drawn by React after that, so without this a cross-page
 * jump lands at the top. Effect-only, so the prerendered markup is unchanged.
 * Honours "reduce motion" by jumping instead of gliding.
 */
export function useScrollToHash(): void {
  useEffect(() => {
    const scrollToCurrentHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return undefined;
      const target = document.getElementById(id);
      if (!target) return undefined;
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      // Next frame: the sections have laid out, and the sticky header's offset
      // comes from the section's scroll-margin-top.
      return requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    };

    let frame = scrollToCurrentHash();
    const onHashChange = () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = scrollToCurrentHash();
    };
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, []);
}
