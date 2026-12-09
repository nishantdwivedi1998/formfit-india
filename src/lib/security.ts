import { analyticsOrigins } from "@/lib/analytics/config";

// GitHub Pages can't send custom headers, so the policy is delivered as a meta tag.
// Next.js inlines small bootstrap scripts, which is why 'unsafe-inline' is needed for scripts.
// 'wasm-unsafe-eval' lets PDF.js use its WebAssembly image decoders.
const directives: Record<string, string[]> = {
  "default-src": ["'self'"],
  "script-src": ["'self'", "'unsafe-inline'", "'wasm-unsafe-eval'", ...analyticsOrigins.script],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "blob:", "data:"],
  "font-src": ["'self'", "data:"],
  "connect-src": ["'self'", "blob:", "data:", ...analyticsOrigins.connect],
  "worker-src": ["'self'", "blob:"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
};

export const contentSecurityPolicy = Object.entries(directives)
  .map(([key, values]) => key + " " + values.join(" "))
  .join("; ");
