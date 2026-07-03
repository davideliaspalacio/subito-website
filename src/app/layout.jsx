import { ONLY_HOME } from '@/lib/flags';

export const metadata = {
  title: 'SÚBITO — Creativity that performs.',
  description: "We build brands that don't just look good, they grow.",
};

// The original design is a fixed 1440px-wide canvas; every page carried
// <meta name="viewport" content="width=1440, initial-scale=1">.
export const viewport = {
  width: 1440,
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Mona+Sans:ital,wght@0,400..900;1,400..900&family=Quicksand:wght@400;500;600;700&family=JetBrains+Mono:wght@400&display=swap"
          rel="stylesheet"
        />
        {/* Shared stylesheets served from /public/shared. url(../assets/...) inside
            them resolves against /shared/ → /assets, so they need no rewriting. */}
        <link rel="stylesheet" href="/shared/styles.css" />
        <link rel="stylesheet" href="/shared/pages.css" />
        <link rel="stylesheet" href="/shared/about.css" />
        <link rel="stylesheet" href="/shared/services.css" />
        <link rel="stylesheet" href="/shared/contact.css" />
        {/* Mobile/responsive overrides — loaded last so it wins the cascade.
            Currently empty (see public/shared/mobile.css); filled from the mobile Figma. */}
        <link rel="stylesheet" href="/shared/mobile.css" />
        <link rel="stylesheet" href="/shared/flags.css" />
      </head>
      <body className={ONLY_HOME ? 'only-home' : undefined}>{children}</body>
    </html>
  );
}
