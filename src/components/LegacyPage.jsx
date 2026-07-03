'use client';

import { useEffect } from 'react';
import Nav from './Nav';

/**
 * Renders one faithfully-ported legacy page: the original body markup is
 * injected verbatim, then the page's original vanilla-JS <script> (stage
 * scaling, custom cursor, scroll bar, reveal-on-view, per-page effects) runs
 * once on mount — exactly as the browser would have executed it.
 */
export default function LegacyPage({ active, html, script }) {
  useEffect(() => {
    if (!script) return;
    const el = document.createElement('script');
    el.textContent = script;
    document.body.appendChild(el);
    return () => {
      el.remove();
    };
  }, [script]);

  return (
    <>
      <Nav active={active} />
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
