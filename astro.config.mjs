import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// Todo (CSS, JS y tipografía) queda dentro de un solo index.html:
// el mismo archivo sirve para el hosting y para abrirlo desde un USB sin internet.
export default defineConfig({
  build: { inlineStylesheets: "always" },
  vite: {
    plugins: [tailwindcss()],
    build: { assetsInlineLimit: 10_000_000 },
  },
});
