export type FileKind = "jpeg" | "png" | "webp" | "pdf";

export const LIMITS = {
  imageMaxBytes: 25 * 1024 * 1024,
  pdfMaxBytes: 100 * 1024 * 1024,
  maxImages: 30,
  maxPdfs: 20,
  // Above ~50 megapixels many phones run out of canvas memory.
  maxImagePixels: 50_000_000,
} as const;

export const IMAGE_KINDS: FileKind[] = ["jpeg", "png", "webp"];
export const PDF_KINDS: FileKind[] = ["pdf"];

const EXTENSIONS: Record<FileKind, string[]> = {
  jpeg: [".jpg", ".jpeg", ".jfif"],
  png: [".png"],
  webp: [".webp"],
  pdf: [".pdf"],
};

const MIME: Record<FileKind, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
};

/** Error with a message that is safe to show to the user as-is. */
export class UserFacingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserFacingError";
  }
}

export function toUserMessage(err: unknown): string {
  if (err instanceof UserFacingError) return err.message;
  if (err instanceof DOMException && err.name === "AbortError") return "The operation was cancelled.";
  return "Something went wrong while processing this file. Please try again, or try a different file.";
}

/** Identify a file from its first bytes ("magic numbers"). */
export function detectKind(bytes: Uint8Array): FileKind | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }
  // PDF spec allows junk before the header, so look for %PDF- in the first 1 KB.
  const head = String.fromCharCode(...bytes.subarray(0, Math.min(bytes.length, 1024)));
  if (head.includes("%PDF-")) return "pdf";
  return null;
}

export async function sniffKind(file: Blob): Promise<FileKind | null> {
  const buf = await file.slice(0, 1024).arrayBuffer();
  return detectKind(new Uint8Array(buf));
}

export function kindLabel(kind: FileKind): string {
  return kind === "jpeg" ? "JPG" : kind.toUpperCase();
}

export function acceptAttribute(kinds: FileKind[]): string {
  return kinds.flatMap((k) => [MIME[k], ...EXTENSIONS[k]]).join(",");
}

export function mimeFor(kind: FileKind): string {
  return MIME[kind];
}

function extensionOf(name: string): string {
  const i = name.lastIndexOf(".");
  return i >= 0 ? name.slice(i).toLowerCase() : "";
}

export interface ValidFile {
  file: File;
  kind: FileKind;
}

export type ValidationResult = { ok: true; value: ValidFile } | { ok: false; message: string };

export function maxBytesFor(kind: FileKind): number {
  return kind === "pdf" ? LIMITS.pdfMaxBytes : LIMITS.imageMaxBytes;
}

export function formatLimit(bytes: number): string {
  return Math.round(bytes / (1024 * 1024)) + " MB";
}

/**
 * Validates one file. The content check is what decides: a JPG renamed to .png
 * is still accepted as a JPG, but a text file renamed to .jpg is rejected.
 */
export async function validateFile(file: File, accept: FileKind[]): Promise<ValidationResult> {
  if (file.size === 0) return { ok: false, message: file.name + ": this file is empty." };

  const kind = await sniffKind(file);
  if (!kind || !accept.includes(kind)) {
    const ext = extensionOf(file.name);
    const claimed = (Object.keys(EXTENSIONS) as FileKind[]).find((k) => EXTENSIONS[k].includes(ext));
    if (claimed && accept.includes(claimed)) {
      return {
        ok: false,
        message:
          file.name + ": the file name says " + kindLabel(claimed) + ", but the content isn't a valid " + kindLabel(claimed) + " file.",
      };
    }
    return { ok: false, message: file.name + ": this file type is not supported." };
  }

  const max = maxBytesFor(kind);
  if (file.size > max) {
    return { ok: false, message: file.name + ": the selected file is larger than the current limit of " + formatLimit(max) + "." };
  }

  return { ok: true, value: { file, kind } };
}

export interface IntakeResult {
  accepted: ValidFile[];
  errors: string[];
}

/** Validates a batch, keeping the order and enforcing the file-count limit. */
export async function intakeFiles(files: File[], accept: FileKind[], maxCount: number, alreadyHave = 0): Promise<IntakeResult> {
  const errors: string[] = [];
  const room = Math.max(0, maxCount - alreadyHave);
  let list = files;
  if (files.length > room) {
    errors.push("You can add up to " + maxCount + " files at a time. " + (files.length - room) + " file(s) were not added.");
    list = files.slice(0, room);
  }
  const accepted: ValidFile[] = [];
  for (const file of list) {
    const res = await validateFile(file, accept);
    if (res.ok) accepted.push(res.value);
    else errors.push(res.message);
  }
  return { accepted, errors };
}
