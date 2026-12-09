import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  detectKind,
  intakeFiles,
  validateFile,
  LIMITS,
  IMAGE_KINDS,
  PDF_KINDS,
  toUserMessage,
  UserFacingError,
} from "@/lib/validation/file";

const fixture = (n: string) => readFileSync(new URL("../fixtures/" + n, import.meta.url));
const asFile = (buf: Uint8Array, name: string, type = "") => new File([buf as BlobPart], name, { type });

describe("detectKind", () => {
  it("recognises real files by their bytes", () => {
    expect(detectKind(fixture("photo.jpg"))).toBe("jpeg");
    expect(detectKind(fixture("transparent.png"))).toBe("png");
    expect(detectKind(fixture("photo.webp"))).toBe("webp");
    expect(detectKind(fixture("three-pages.pdf"))).toBe("pdf");
  });
  it("returns null for unknown content", () => {
    expect(detectKind(new TextEncoder().encode("hello world"))).toBeNull();
    expect(detectKind(new Uint8Array())).toBeNull();
  });
});

describe("validateFile", () => {
  it("accepts a JPG even if it is named .png", async () => {
    const res = await validateFile(asFile(fixture("photo.jpg"), "renamed.png"), IMAGE_KINDS);
    expect(res.ok && res.value.kind).toBe("jpeg");
  });
  it("rejects text pretending to be a JPG", async () => {
    const res = await validateFile(asFile(fixture("not-an-image.jpg"), "fake.jpg", "image/jpeg"), IMAGE_KINDS);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.message).toContain("isn't a valid JPG");
  });
  it("rejects unsupported types", async () => {
    const res = await validateFile(asFile(fixture("three-pages.pdf"), "doc.pdf"), IMAGE_KINDS);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.message).toContain("not supported");
  });
  it("rejects empty and oversized files", async () => {
    const empty = await validateFile(asFile(new Uint8Array(), "a.jpg"), IMAGE_KINDS);
    expect(empty.ok).toBe(false);
    const big = new Uint8Array(LIMITS.imageMaxBytes + 10);
    big.set([0xff, 0xd8, 0xff]);
    const res = await validateFile(asFile(big, "big.jpg"), IMAGE_KINDS);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.message).toContain("larger than the current limit");
  });
});

describe("intakeFiles", () => {
  it("enforces the file count and keeps order", async () => {
    const pdf = fixture("two-pages.pdf");
    const files = Array.from({ length: 4 }, (_, i) => asFile(pdf, "f" + i + ".pdf"));
    const res = await intakeFiles(files, PDF_KINDS, 3, 1);
    expect(res.accepted.map((a) => a.file.name)).toEqual(["f0.pdf", "f1.pdf"]);
    expect(res.errors[0]).toContain("up to 3 files");
  });
});

describe("toUserMessage", () => {
  it("never leaks internal errors", () => {
    expect(toUserMessage(new UserFacingError("Shown"))).toBe("Shown");
    expect(toUserMessage(new TypeError("x is undefined at foo.js:12"))).not.toContain("foo.js");
  });
});
