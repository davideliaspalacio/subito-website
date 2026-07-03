# SÚBITO — Next.js

Conversión a **Next.js 15 (App Router)** del sitio estático original de SÚBITO,
manteniendo el diseño **idéntico** (mismo HTML, CSS, imágenes y comportamiento JS).

## Cómo correrlo

```bash
cd subito-next
npm install      # solo la primera vez
npm run dev      # http://localhost:3000
```

Producción:

```bash
npm run build
npm start
```

## Preview home-only (para el cliente)

Flag por variable de entorno booleana (`NEXT_PUBLIC_ONLY_HOME`). Cuando es
`true`, en producción **solo se muestra la página principal** (`/`): las demás
rutas devuelven 404 y sus enlaces (menú del nav y links del footer) se ocultan.

```bash
# preview home-only
NEXT_PUBLIC_ONLY_HOME=true npm run build && npm start
```

En Vercel/hosting: agregar la variable `NEXT_PUBLIC_ONLY_HOME=true` en el entorno
de producción. Se hornea en el build, así que hay que redeployar tras cambiarla.
Para mostrar todas las vistas otra vez, ponerla en `false` (o quitarla) y redeployar.
Lógica en `src/lib/flags.js`. Ver `.env.example`.

> Deploy: la app está en la raíz del repo, así que Vercel la detecta sin
> configurar Root Directory. Solo agrega la variable de entorno si quieres el
> preview home-only.

## Rutas (una por vista original)

| Ruta               | Vista original                     |
| ------------------ | ---------------------------------- |
| `/`                | `home/index.html`                  |
| `/about`           | `about/about.html`                 |
| `/portfolio`       | `portfolio/portfolio.html`         |
| `/services`        | `services/services.html`           |
| `/blog`            | `blog/blog.html`                   |
| `/individual-blog` | `individual-blog/individual-blog.html` |
| `/contact`         | `contact/contact.html`             |
| `/privacy`         | `privacy/privacy.html`             |
| `/terms`           | `terms/terms.html`                 |

## Cómo está armado

El diseño original es un **lienzo fijo de 1440px** posicionado en absoluto y
escalado al viewport por JS. Para conservarlo al 100% sin reescribir cada píxel:

- `src/legacy/*.js` — el HTML de cada página (extraído tal cual del original) y
  su `<script>` original. Generado desde los `.html` originales; no editar a mano.
- `src/components/LegacyPage.jsx` — inyecta ese HTML y ejecuta el script original
  (escalado, cursor, barra de scroll, animaciones *reveal*, efectos por página).
- `src/components/Nav.jsx` — la barra de navegación (equivalente a `shared/nav.js`),
  con enlaces a las rutas de Next y estado activo por página.
- `src/app/layout.jsx` — `<head>` con las fuentes de Google y los CSS compartidos.
- `public/assets/` — todas las imágenes.
- `public/shared/` — `styles.css`, `pages.css`, `about.css`, `services.css`, `contact.css`.

La navegación usa `<a>` normales (recarga completa), igual que el sitio original.
