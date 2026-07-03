import fs from 'node:fs';
import path from 'node:path';

const SRC = '/Users/1234/Downloads/Sitio Web Subito';
const OUT = path.join(SRC, 'subito-next/src/legacy');
fs.mkdirSync(OUT, { recursive: true });

const pages = {
  home: 'home/index.html',
  about: 'about/about.html',
  portfolio: 'portfolio/portfolio.html',
  services: 'services/services.html',
  blog: 'blog/blog.html',
  'individual-blog': 'individual-blog/individual-blog.html',
  contact: 'contact/contact.html',
  privacy: 'privacy/privacy.html',
  terms: 'terms/terms.html',
};

// Shared footer markup (mirror of shared/footer.js output), with the logo image
// referenced from /assets and links pointed at Next routes.
const footerHTML = `
    <footer class="footer" style="position:relative;left:0;top:0;width:1440px">
      <div class="divider"></div>
      <div class="left">
        <h3>READY TO TAKE YOUR BRAND TO THE<br/><span class="gradient-text">NEXT LEVEL?</span></h3>
        <img src="/assets/logo.png" alt="Súbito" class="logo-mark" />
      </div>
      <div class="right">
        <a href="/contact" class="btn cta-wrap"><span>Let&prime;s meet</span></a>
        <div class="socials">
          <a aria-label="TikTok"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.6 6.3a4.8 4.8 0 0 1-3.4-1.5V15a5.5 5.5 0 1 1-5.5-5.5c.3 0 .6 0 .9.1v2.7a2.8 2.8 0 1 0 1.9 2.7V2h2.7a4.8 4.8 0 0 0 3.4 4.3v0z"/></svg></a>
          <a aria-label="LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h4v4H4zm0 6h4v10H4zM10 10h4v1.5c.6-1 2-1.7 3.4-1.7 2.7 0 4.6 1.8 4.6 5V20h-4v-4.7c0-1.5-.5-2.4-1.8-2.4s-2.2.9-2.2 2.4V20h-4z"/></svg></a>
          <a aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 22v-9h3l1-4h-4V6.5c0-1 .3-1.5 1.6-1.5H17V2h-2.5C11.6 2 10 3.6 10 6.5V9H7v4h3v9z"/></svg></a>
          <a aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".9" fill="currentColor"/></svg></a>
          <a aria-label="Email" href="mailto:Info@subitoagency.com"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5h18a1 1 0 0 1 1 1v.4l-10 6.2L2 6.4V6a1 1 0 0 1 1-1zm19 3.6V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.6l10 6.2 10-6.2z"/></svg></a>
        </div>
        <div class="nav-links">
          <a href="/about">ABOUT</a><a href="/portfolio">PORTFOLIO</a>
          <a href="/services">SERVICES</a><a href="/blog">BLOG</a>
          <a href="/privacy">PRIVACY POLICY</a><a href="/terms">TERMS OF USE</a>
        </div>
      </div>
      <div class="copyright">© 2026 Súbito. All rights reserved.</div>
    </footer>`;

function fixLinks(s) {
  return s
    .replace(/\.\.\/home\/index\.html#/g, '/#')
    .replace(/\.\.\/home\/index\.html/g, '/')
    .replace(/\.\.\/about\/about\.html/g, '/about')
    .replace(/\.\.\/portfolio\/portfolio\.html/g, '/portfolio')
    .replace(/\.\.\/services\/services\.html/g, '/services')
    .replace(/\.\.\/individual-blog\/individual-blog\.html/g, '/individual-blog')
    .replace(/\.\.\/blog\/blog\.html/g, '/blog')
    .replace(/\.\.\/contact\/contact\.html/g, '/contact')
    .replace(/\.\.\/privacy\/privacy\.html/g, '/privacy')
    .replace(/\.\.\/terms\/terms\.html/g, '/terms');
}
function fixAssets(s) {
  return s.replace(/\.\.\/assets\//g, '/assets/');
}
function fixAll(s) {
  return fixAssets(fixLinks(s));
}

// Wrap every <img src="/assets/x.jpg|png"> in a <picture> that serves a .webp
// (90% smaller) with the original as fallback, and adds lazy/async loading.
// display:contents keeps the wrapper layout-transparent, so nothing shifts.
function wrapImages(html) {
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    const srcM = tag.match(/\bsrc\s*=\s*"([^"]+)"/i);
    if (!srcM) return tag;
    const m = srcM[1].match(/^(\/assets\/[^"']+)\.(?:jpe?g|png)$/i);
    if (!m) return tag;
    let img = tag;
    if (!/\bloading\s*=/.test(img)) img = img.replace(/<img\b/i, '<img loading="lazy"');
    if (!/\bdecoding\s*=/.test(img)) img = img.replace(/<img\b/i, '<img decoding="async"');
    return `<picture style="display:contents"><source type="image/webp" srcset="${m[1]}.webp"/>${img}</picture>`;
  });
}

const summary = [];

for (const [name, rel] of Object.entries(pages)) {
  let raw = fs.readFileSync(path.join(SRC, rel), 'utf8');

  // Collect <style> blocks that live in <head> (page-specific inline CSS).
  const headHtml = (raw.match(/<head[\s\S]*?<\/head>/i) || [''])[0];
  const headStyles = (headHtml.match(/<style[\s\S]*?<\/style>/gi) || []).join('\n');

  // Body inner HTML.
  let body = (raw.match(/<body[^>]*>([\s\S]*?)<\/body>/i) || [null, ''])[1];

  // Pull out <script> blocks in document order; keep inline code + app.js,
  // drop nav.js / footer.js (reproduced as React <Nav/> and injected footer).
  const scripts = [];
  body = body.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (m, attrs, code) => {
    const srcM = attrs.match(/src\s*=\s*["']([^"']+)["']/i);
    if (srcM) {
      if (/app\.js/.test(srcM[1])) {
        scripts.push(fs.readFileSync(path.join(SRC, 'shared/app.js'), 'utf8'));
      }
      return '';
    }
    scripts.push(code);
    return '';
  });

  // Drop the bundler thumbnail template.
  body = body.replace(/<template[\s\S]*?<\/template>/gi, '');

  // Inject the shared footer where footer.js used to.
  body = body.replace(/<div id="footer-slot">\s*<\/div>/gi, footerHTML);

  // Prepend any head-level <style> so it still applies inside the injected DOM.
  if (headStyles.trim()) body = headStyles + '\n' + body;

  body = wrapImages(fixAll(body).trim());
  const script = scripts.map(fixAll).join('\n;\n');

  const mod =
    `// AUTO-GENERATED from ${rel} — faithful port of the original markup + scripts.\n` +
    `export const html = ${JSON.stringify(body)};\n` +
    `export const script = ${JSON.stringify(script)};\n`;
  fs.writeFileSync(path.join(OUT, `${name}.js`), mod);
  summary.push(`${name}: html ${body.length}b, script ${script.length}b, ${scripts.length} script block(s)`);
}

console.log(summary.join('\n'));
