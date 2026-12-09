// PDF.js loads its worker, fonts, CMaps and wasm decoders as separate files.
// Copy them into public/pdfjs so they are served from our own origin.
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const pkgDir = dirname(require.resolve("pdfjs-dist/package.json"));
const dest = join("public", "pdfjs");

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
cpSync(join(pkgDir, "build", "pdf.worker.min.mjs"), join(dest, "pdf.worker.min.mjs"));
for (const dir of ["cmaps", "standard_fonts", "wasm"]) {
  cpSync(join(pkgDir, dir), join(dest, dir), { recursive: true });
}
console.log("Copied PDF.js assets to public/pdfjs");
