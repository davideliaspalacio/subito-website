# Figma cache — cómo NO quemar tokens

Este script jala el diseño de Figma **una sola vez** por la REST API, guarda el
JSON pesado en disco (`cache/raw/`, ignorado por git) y produce dos vistas
livianas que sí se leen:

- `cache/outline/<id>.txt` — árbol indentado: tipo · nombre · tamaño · color · texto.
- `cache/simplified/<id>.json` — mismo árbol en JSON compacto (layout, fuentes, fills, radios).
- `cache/images/<id>.png` — render @2x del nodo, para comparar visualmente (barato).

Así el modelo nunca carga los 100–300k tokens del JSON crudo: solo el resumen
del frame que estamos tocando.

## Setup (una vez)

1. Figma → Settings → Security → **Personal access tokens** → generar uno con
   scope **File content: read**.
2. Guardarlo en `subito-next/figma/.token` (una línea) — está gitignoreado.

## Uso

```bash
cd subito-next
npm run figma -- pages                 # lista las páginas del archivo (barato)
npm run figma -- node 62-1018          # jala un frame (blog, services, etc.) y lo condensa
npm run figma -- node 62-1018 8        # con más profundidad
npm run figma -- image 62-1018         # render PNG @2x del frame
```

Los ids se aceptan como `62-1018` o `62:1018`. El file key por defecto es el de
Súbito (`EDkJ3gRygFK9YczwBa7RFQ`); se puede cambiar con `FIGMA_FILE_KEY=...`.

## Flujo de trabajo para "qué falta / qué está mal"

1. `pages` → identificar los frames de cada vista (blog, services, home mobile…).
2. `node <id>` de la vista → leer el `outline` y comparar contra el componente
   Next actual → lista de diferencias.
3. `image <id>` → captura de referencia para el pixel-perfect.
4. Corregir el componente. Re-jalar solo si el diseño cambió (si no, la caché ya sirve).
