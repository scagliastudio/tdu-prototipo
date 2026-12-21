# Landing TDU · prototipo navegable

Prototipo en alta fidelidad de la landing institucional de TDU (Grupo Codylsa), hecho en React + Vite.

- `index.html`: visor con pestañas Desktop / Tablet / Mobile (para revisar con el cliente).
- `sitio.html`: el sitio solo.

## Trabajar

```bash
npm install
npm run dev      # servidor local
npm run build    # genera dist/ (sitio estático, rutas relativas)
```

## Publicar

El build es 100% estático, así que sirve cualquier hosting:

- **Vercel / Netlify** (funciona con repo privado en plan gratis): importar el repo; framework Vite, build `npm run build`, salida `dist`.
- **GitHub Pages**: ya está el workflow `.github/workflows/pages.yml`. Activarlo en Settings > Pages > Source = "GitHub Actions". Con plan gratis, el repo tiene que ser público.

Las páginas llevan `noindex` para que no aparezcan en buscadores.

## Contenido

- `src/rb/`: componentes copiados de React Bits (github.com/DavidHDev/react-bits, licencia MIT + Commons Clause en `src/rb/LICENSE-react-bits.md`): PillNav, StaggeredMenu, SplitText, CountUp, AnimatedContent, SpotlightCard, Carousel.
  - Único cambio: StaggeredMenu con textos en español y cierre al elegir un ítem.
- `src/amba.js`: mapa de cobertura generado con `scripts/amba-build.py` (cartografía IGN, github.com/mgaitan/departamentos_argentina).
- `scripts/pantallas-mapa.py`: script que puso el mapa en las pantallas de la foto del CD Santos Lugares.
- Dependencias: react, motion, gsap, @gsap/react, @hugeicons/react, @hugeicons/core-free-icons.

## Supuestos a confirmar con TDU

Partidos y comunas de la cobertura, ubicación de los centros, detalle de "Ver más", opciones de "Tipo de consulta", misión y visión, redes y textos legales del pie. El panel "Notas del prototipo" los marca en el sitio.
