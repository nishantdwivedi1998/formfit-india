# FormFit India

**Prepare your files. Apply with confidence.**

FormFit India is a set of free tools for getting photos, signatures and documents ready for online application forms in India:
government jobs, bank exams, entrance exams, admissions and scholarships. Everything runs in the browser. Files are never uploaded.

Live site: https://nishantdwivedi1998.github.io/formfit-india/

## Why I built it

Every application form wants something slightly different: "photo 200 × 230 px, 20–50 KB", "signature 10–20 KB", "PDF under 500 KB".
Most tools that do this are covered in ads or upload your documents to a server. I wanted something simple, fast on a phone,
and private by design.

## Tools

| Tool                       | Route                       | What it does                                                                               |
| -------------------------- | --------------------------- | ------------------------------------------------------------------------------------------ |
| Compress Image to Exact KB | `/tools/image-to-kb/`       | Binary-searches JPG/WebP quality (and optionally dimensions) to land just under a KB limit |
| Image Compressor           | `/tools/image-compressor/`  | Quality slider and presets, format choice, live preview and real output size               |
| Photo Resizer              | `/tools/photo-resizer/`     | Pixels or percentage, aspect lock, centre-crop to 1:1, 4:3, 3:2, 16:9, 3:4                 |
| Signature Resizer          | `/tools/signature-resizer/` | Drag-to-crop, auto-trim whitespace, clean white background, exact size and KB              |
| Image Format Converter     | `/tools/image-converter/`   | JPG ⇄ PNG ⇄ WebP, batch queue with retry/cancel, ZIP download                              |
| Image to PDF               | `/tools/image-to-pdf/`      | Reorder, rotate, A4/Letter/image size/custom, margins, fit modes, layout preview           |
| PDF Compressor             | `/tools/pdf-compressor/`    | Lossless clean-up, or opt-in "rebuild as images" for scans                                 |
| PDF Merge                  | `/tools/pdf-merge/`         | Reorder, page counts, validation of every input                                            |
| PDF Split                  | `/tools/pdf-split/`         | Page ranges, selected pages or every page, ZIP for multiple outputs                        |
| PDF to JPG                 | `/tools/pdf-to-jpg/`        | Renders pages with PDF.js at 72–300 DPI, JPG or PNG, ZIP download                          |

There are also exam presets (`/presets/`) taken from official notifications, six how-to guides (`/guides/`), and the usual legal pages.

## Stack

- Next.js 15 (App Router) with static export, React 19, TypeScript
- Tailwind CSS 4 and shadcn/ui-style components on Radix primitives, Lucide icons
- Canvas API + a Web Worker (OffscreenCanvas) for image encoding, with a main-thread fallback
- pdf-lib for creating, merging and splitting PDFs; PDF.js for rendering pages
- JSZip for batch downloads
- Vitest for unit tests, Playwright for browser tests

Heavy libraries (pdf-lib, PDF.js, JSZip) are loaded with dynamic imports only when a tool needs them, so the home page stays light.

## Getting started

Requires Node.js 22.13 or newer.

```bash
npm install
npm run dev          # http://localhost:3000/formfit-india/
```

`predev` and `prebuild` copy the PDF.js worker, fonts, CMaps and wasm decoders into `public/pdfjs/` (git-ignored).

## Scripts

| Command             | Description                                          |
| ------------------- | ---------------------------------------------------- |
| `npm run dev`       | Development server                                   |
| `npm run build`     | Static export to `out/`                              |
| `npm run preview`   | Serve `out/` at http://localhost:4173/formfit-india/ |
| `npm run lint`      | ESLint                                               |
| `npm run typecheck` | TypeScript, no emit                                  |
| `npm test`          | Unit tests (Vitest)                                  |
| `npm run test:e2e`  | Browser tests (Playwright) against the built site    |
| `npm run format`    | Prettier                                             |

For the browser tests, build first. If Playwright's own Chromium isn't installed, point it at a local Chrome:

```bash
npm run build
CHROME_PATH=/usr/bin/google-chrome npm run test:e2e
# or against the live site
BASE_URL=https://nishantdwivedi1998.github.io/formfit-india/ npm run test:e2e
```

## Deployment

The site is a fully static export, deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.
The workflow runs lint, typecheck and unit tests before building, so a broken commit doesn't get published.

To deploy somewhere else (Netlify, Cloudflare Pages, a custom domain), build with the base path you need:

```bash
NEXT_PUBLIC_BASE_PATH="" npm run build   # serve from the domain root
```

and update `url` in `src/lib/site.ts` so canonical URLs, the sitemap and Open Graph tags point to the right place.

## Configuration

Site settings live in `src/lib/site.ts`:

- `url`: public URL including the base path (used for canonical links, sitemap, Open Graph)
- `contactEmail`: **TODO**, empty for now. When empty, the Contact page points to GitHub issues.
- `googleSiteVerification`: Google Search Console "HTML tag" code. Paste only the `content` value; the
  `<meta name="google-site-verification">` tag is rendered only when this is set.

### Environment variables

All optional. None are secret; they're baked into the static build.

| Variable                      | Default          | Purpose                                                                                                     |
| ----------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_BASE_PATH`       | `/formfit-india` | Sub-path the site is served from                                                                            |
| `NEXT_PUBLIC_GOATCOUNTER_URL` | empty (off)      | e.g. `https://yourcode.goatcounter.com/count` to enable cookie-free analytics                               |
| `NEXT_PUBLIC_ADS_ENABLED`     | `false`          | Shows the reserved ad slots. Keep off until there's enough content and the provider's policies are reviewed |

## Privacy

- Files are processed in the browser and never sent anywhere.
- Nothing is written to localStorage or cookies. Object URLs are revoked after use and bitmaps are closed.
- Analytics are off by default. When enabled, only event names like `pdf-merge/download_clicked` are sent, never file names or content.
- A Content Security Policy is set via a meta tag (GitHub Pages can't send custom headers).

## Known limitations

- **Static hosting.** There's no backend, so there are no API routes, no server-side analytics and no contact form. Contact goes
  through email (once set) or GitHub issues.
- **Security headers.** GitHub Pages doesn't allow custom HTTP headers. The CSP is a meta tag and has to allow inline scripts
  because Next.js inlines its bootstrap code. `frame-ancestors` and similar header-only protections aren't available.
- **robots.txt** is generated at `/formfit-india/robots.txt`, but crawlers only read robots.txt at a domain root. Submit
  `sitemap.xml` in Search Console; with a custom domain this goes away.
- **PDF compression** in a browser can't re-encode images inside a PDF while keeping text. The lossless method often gives small
  savings; the image method is much stronger but makes text unselectable, so it's opt-in.
- **WebP output** depends on the browser. Older Safari versions can't encode WebP; the tool says so instead of saving a PNG.
- **HEIC** files aren't accepted directly. iPhones usually convert to JPG when picking from the photo library.
- **Memory.** Everything runs on the device, so very large images (over 50 MP) and long PDFs at high DPI are limited or slow on phones.
- **Merged/split PDFs** keep pages and content but not bookmarks or form fields.
- **Presets** reflect the linked notice on the date shown. Requirements change, so the UI always tells people to check the official portal.
- Tested in Chrome (desktop and a 412 px mobile viewport). Edge, Firefox and Safari and real devices still need a manual pass.

## Adding a new tool

1. Add an entry to `src/lib/tools.ts` (slug, name, description, icon, related tools).
2. Put processing logic in `src/lib/image/` or `src/lib/pdf/`. Keep it free of React so it can be unit tested.
3. Build the UI in `src/components/tools/<slug>.tsx` using the shared pieces: `Dropzone`, `Panel`, `ProcessingStatus`,
   `ErrorState`, `DownloadButton`, and the `useImageInput` / `usePdfFiles` hooks for validated input.
4. Create `src/app/tools/<slug>/page.tsx` with `pageMetadata(...)` and wrap the tool in `<ToolPage>` with steps and FAQ.
5. The sitemap and footer pick it up from the tools list. Add unit tests for the logic and a Playwright test for the flow.

## Project structure

```
src/
  app/            routes (tools, presets, guides, legal pages, sitemap, robots, manifest)
  components/     layout, ui (shadcn-style), tools, upload, presets, guides
  hooks/          input handling, object URLs, preset query params
  lib/            image/, pdf/, validation/, seo/, analytics/, content
  workers/        image encoding worker
tests/
  unit/           Vitest
  e2e/            Playwright
  fixtures/       sample images and PDFs (regenerate PDFs with node tests/fixtures/make-pdfs.mjs)
```

## License

MIT
