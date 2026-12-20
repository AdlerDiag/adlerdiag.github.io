# AdlerDiag

Sitio estático del producto **AdlerDiag** — diagnóstico y codificación OBD-II para grupo VAG (VW, Audi, SEAT, Skoda).

Publicado en GitHub Pages: [https://adlerdiag.github.io/](https://adlerdiag.github.io/)

## Idiomas

| Ruta | Idioma |
|------|--------|
| `/` (`index.html`) | Español (ES, predeterminado) |
| `/en/` | English |
| `/fr/` | Français |
| `/de/` | Deutsch |

La página de confirmación de Stripe permanece en `https://adlerdiag.github.io/gracias.html` (`noindex`) con variantes en `/en/gracias.html`, `/fr/gracias.html` y `/de/gracias.html`.

## Estructura

- `index.html` — landing en español
- `en/`, `fr/`, `de/` — landings localizadas
- `gracias.html` — confirmación de pedido (redirect Stripe)
- `css/style.css` — estilos
- `js/catalog.js` — catálogo VAG + mapa VIN (cliente)
- `js/site.js` — verificador VIN, filtros y UI (cadenas ES/EN/FR/DE)
- `images/` — logotipo y fotos de producto
- `3d/` — visor 3D del hardware
- `sitemap.xml` — rutas indexables (sin `gracias.html`)

Sin build: GitHub Pages sirve la raíz de `main` directamente.
