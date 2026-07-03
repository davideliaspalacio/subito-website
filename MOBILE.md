# Plan de responsive / mobile

**Estado:** andamiaje montado, en espera del diseño **mobile de Figma** para
implementar pixel-perfect. El desktop actual **no se toca** hasta entonces.

## Por qué mobile hoy se ve mal

El sitio es un lienzo fijo de **1440px** posicionado en absoluto y **escalado**
al viewport por JS (`scale = min(1, innerWidth/1440)`), y además fuerza
`<meta viewport width=1440>`. En un teléfono eso es un desktop **encogido**
(todo diminuto), no una maqueta adaptada.

## Qué hay que cambiar (cuando llegue el Figma mobile)

1. **Viewport** → `width=device-width, initial-scale=1` (en `src/app/layout.jsx`,
   `export const viewport`). Deja de forzar 1440.
2. **Escalado JS** → hacer que `fit()` (en los scripts de cada página / `app.js`)
   **solo escale en ≥ 1024px**; por debajo, `transform:none` y ancho fluido.
3. **Layouts reales por breakpoint** → en `public/shared/mobile.css`, convertir el
   posicionamiento absoluto de cada sección a stack vertical (flex/grid), unidades
   relativas y tipografías fluidas con `clamp()`.
4. **Navbar mobile** → `Nav.jsx` (ya es componente React) pasa a menú hamburguesa
   por debajo de 768px.

## Orden de trabajo

1. **Blog** (prioridad 1 — hoy está mal).
2. **Services** (prioridad 2 — hoy está mal).
3. Home, About, Portfolio, Contact, Individual-blog, Privacy, Terms.

Cada vista se comparará contra su frame mobile en Figma usando la caché
(`figma/README.md`): outline + PNG de referencia, sin quemar tokens.

## Breakpoints

| Rango        | Objetivo                          |
| ------------ | --------------------------------- |
| ≤ 480px      | phone                             |
| ≤ 767px      | phone / phablet                   |
| 768–1023px   | tablet                            |
| ≥ 1024px     | desktop (lienzo 1440 escalado)    |
