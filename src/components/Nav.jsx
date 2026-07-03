'use client';

import { useEffect, useState } from 'react';

// Mirror of shared/nav.js — the floating sticky navbar, auto-injected on every
// page in the original site. `active` marks the current section (blog also
// stays active on the individual-blog article, matching the original).
const items = [
  { label: 'ABOUT', href: '/about', match: ['about'] },
  { label: 'PORTFOLIO', href: '/portfolio', match: ['portfolio'] },
  { label: 'SERVICES', href: '/services', match: ['services'] },
  { label: 'BLOG', href: '/blog', match: ['blog', 'individual-blog'] },
  { label: 'GET IN TOUCH', href: '/contact', match: ['contact'], cta: true },
];

export default function Nav({ active }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`nav${scrolled ? ' scrolled' : ''}`} id="topnav">
      <a href="/" className="logo-link" aria-label="Home">
        <picture style={{ display: 'contents' }}>
          <source type="image/webp" srcSet="/assets/logo.webp" />
          <img className="logo" src="/assets/logo.png" alt="Súbito" fetchPriority="high" />
        </picture>
      </a>
      <div className="menu">
        {items.map((it) => {
          const isActive = it.match.includes(active) ? ' is-active' : '';
          return (
            <a key={it.label} href={it.href} className={`${it.cta ? 'cta' : ''}${isActive}`}>
              {it.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
