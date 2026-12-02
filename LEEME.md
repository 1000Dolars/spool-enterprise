# Spool Enterprise: presentación

Astro + Tailwind + GSAP. Al compilar sale **un solo archivo**: `dist/index.html`.

## Comandos
- `npm install`: instala dependencias (solo la primera vez)
- `npm run dev`: ver cambios en vivo
- `npm run build`: genera `dist/index.html`
- `npm run preview`: ver el resultado compilado

## El día de la exposición
1. Abre `dist/index.html` desde un USB; no necesita internet. Llévalo aunque haya enlace publicado: las redes de colegio suelen bloquear sitios.
2. Pulsa `F` para pantalla completa.
3. Avanza con flecha abajo, flecha derecha, AvPág, Espacio o un clicker. Retrocede con las contrarias. Inicio y Fin van a los extremos. La rueda del mouse también funciona.

## Antes de exponer
- Completa equipo, institución y contacto al inicio de `src/components/Cierre.astro`. Luego `npm run build`.
- Confirma cifras y leyes en sus fuentes oficiales. Se contrastaron en buscadores, no en el texto completo.
- Ensaya en la laptop del colegio con el proyector.

## Carpetas
- `src/components/`: una escena por archivo
- `src/styles/global.css`: colores, tamaños y composición
- `src/scripts/presentacion.js`: animaciones y teclado
- `respaldo-html/`: primera versión sin Astro. Quedó congelada y no incluye las correcciones posteriores.

## Licencias
- GSAP: licencia estándar sin costo (gsap.com/standard-license)
- Bricolage Grotesque: SIL OFL 1.1 (`src/assets/LICENSE`)

## Publicar en GitHub Pages
La web está en https://1000dolars.github.io/spool-enterprise/ y se sirve desde la rama `gh-pages`, que solo contiene el archivo compilado.
Para actualizarla tras un cambio:
1. `npm run build`
2. Sube `dist/index.html` a la rama `gh-pages` (pídeselo a Claude o hazlo a mano).
