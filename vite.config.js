import { readdirSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Pages serves static files. Index optional marks once instead of probing missing URLs.
const marks = ["brands", "certs"].flatMap(dir =>
  readdirSync(new URL(`./public/assets/${dir}/`, import.meta.url), { recursive: true })
    .filter(file => /\.(svg|png|jpe?g|webp)$/i.test(file))
    .map(file => `/assets/${dir}/${file.replaceAll("\\", "/")}`)
);

// Custom domain (0vas.com) serves from root; keep base "/".
export default defineConfig({
  define: { __PUBLIC_MARKS__: JSON.stringify(marks) },
  plugins: [react()],
  base: "/",
});
