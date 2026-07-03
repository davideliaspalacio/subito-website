# Performance — imágenes y carga

## Qué se hizo

Las imágenes eran el mayor lastre (**8.5 MB** en los 46 assets usados; varios PNG
de 2–4 MB que en realidad eran fotos). Se montó un pipeline de optimización:

1. **Recompresión** de cada asset en su propio formato (JPEG mozjpeg q80 /
   PNG lossless) → fallback más liviano, **mismo nombre** (no rompe nada).
2. **WebP** generado para cada asset (`scripts/optimize-images.mjs`, con `sharp`).
3. **`<picture>`** — cada `<img>` se envuelve con `<source type="image/webp">` +
   el original como fallback (`scripts/generate-pages.mjs`). `display:contents`
   mantiene el wrapper transparente al layout (cero desplazamientos).
4. **`image-set()`** en los fondos CSS grandes (hero-bg, video-bg, blog-bg,
   blog-tablet, about-hero, about-side-photo) con fallback jpg/png.
5. **`loading="lazy"` + `decoding="async"`** en todas las imágenes de contenido;
   el logo del nav va `fetchPriority="high"`.
6. Originales intactos respaldados en `.image-originals/` (re-optimización determinista).

## Resultado (medido)

| Métrica                          | Antes    | Después (fallback) | Después (WebP) |
| -------------------------------- | -------- | ------------------ | -------------- |
| Total 46 assets usados           | 8.28 MB  | 1.69 MB (−80%)     | 0.80 MB (−90%) |
| Página `/about` (la más pesada)  | ~1.8 MB  | —                  | **268 KB medidos** |

Todos los navegadores modernos reciben WebP; los antiguos, el JPEG/PNG recomprimido.

## Cómo re-ejecutar el pipeline

```bash
cd subito-next
npm run optimize:images     # recomprime + genera .webp (re-lee de .image-originals)
npm run generate:pages      # re-genera src/legacy/*.js con <picture> + lazy
# opcional: agregar AVIF
node scripts/optimize-images.mjs --avif
```

## Test de performance (Lighthouse)

El dev server no es representativo (sin minificar). Medir contra producción:

```bash
npm run build && npm start           # http://localhost:3000
npx lighthouse http://localhost:3000 --view --preset=desktop
npx lighthouse http://localhost:3000 --view --form-factor=mobile   # OJO: mobile aún pendiente (ver MOBILE.md)
```

## Pendiente / oportunidades

- **~15 MB de assets sin usar** en `public/assets/` (versiones `.png` de fotos que
  el sitio no referencia, y `*-orig.png`). No afectan la carga (el navegador no los
  pide) pero inflan el deploy. Se pueden borrar sin riesgo (los originales están en
  la carpeta padre). Avísame y los limpio.
- **AVIF** como tercer `<source>` (otro ~15–20% sobre WebP) si se quiere exprimir más.
