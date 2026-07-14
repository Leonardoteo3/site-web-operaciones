# Web Pastel — Seguridad Operacional

Sitio estático de un slide animado (formato 960×540, escalado responsivo a la ventana)
estilo pastel/kawaii. Diseñado en Illustrator y exportado con el pipeline
Illustrator → HTML/JS.

## Contenido

| Archivo | Qué es |
|---|---|
| `index.html` | La escena completa (SVG inline + foto embebida en base64) |
| `anim.css` | Animaciones declarativas (loops, estados iniciales) |
| `anim.js` | Secuencias de entrada e interacción (Web Animations API) |

Es 100% estático: no necesita build ni servidor. Se puede abrir `index.html`
directamente o servir la carpeta en cualquier host estático.

## Desarrollo local

Cualquier servidor estático sirve, por ejemplo:

```bash
npx serve .
```

## Despliegue

Pensado para **Vercel** (preset "Other" / static, sin build). Cada push a la rama
principal redepliega automáticamente.
