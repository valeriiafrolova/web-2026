import { defineConfig } from "vite";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), "src");

export default defineConfig({
  root: srcDir,
  // Relative base keeps asset paths working on GitHub Pages (/<repo>/ sub-folder)
  base: "./",
  server: { port: 5173, open: true },
  preview: { port: 4173 },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      input: {
        index: resolve(srcDir, "index.html"),
        courses: resolve(srcDir, "courses.html"),
        courseDetails: resolve(srcDir, "course-details.html"),
        enrollment: resolve(srcDir, "enrollment.html")
      }
    }
  }
});
