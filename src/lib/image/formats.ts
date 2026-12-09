import { UserFacingError } from "@/lib/validation/file";

export type OutputFormat = "jpeg" | "png" | "webp";

export const OUTPUT_FORMATS: { id: OutputFormat; label: string; mime: string; ext: string; lossy: boolean; alpha: boolean }[] = [
  { id: "jpeg", label: "JPG", mime: "image/jpeg", ext: ".jpg", lossy: true, alpha: false },
  { id: "png", label: "PNG", mime: "image/png", ext: ".png", lossy: false, alpha: true },
  { id: "webp", label: "WebP", mime: "image/webp", ext: ".webp", lossy: true, alpha: true },
];

export function formatInfo(id: OutputFormat) {
  return OUTPUT_FORMATS.find((f) => f.id === id)!;
}

/** Some browsers silently fall back to PNG for formats they can't encode. */
export function assertEncodedAs(blob: Blob, format: OutputFormat) {
  if (blob.type !== formatInfo(format).mime) {
    throw new UserFacingError(
      "Your browser can't create " + formatInfo(format).label + " files. Please choose a different output format.",
    );
  }
}
