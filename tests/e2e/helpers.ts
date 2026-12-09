import { expect, type Download, type Page } from "@playwright/test";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";

export const fixture = (name: string) => join(__dirname, "..", "fixtures", name);

export async function upload(page: Page, files: string | string[]) {
  const list = Array.isArray(files) ? files : [files];
  await page.locator('input[type="file"]').first().setInputFiles(list.map(fixture));
}

export async function saveDownload(page: Page, trigger: () => Promise<void>): Promise<{ download: Download; size: number; bytes: Buffer }> {
  const [download] = await Promise.all([page.waitForEvent("download"), trigger()]);
  const path = await download.path();
  expect(path).toBeTruthy();
  return { download, size: statSync(path!).size, bytes: readFileSync(path!) };
}

export function isJpeg(b: Buffer) {
  return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
}
export function isPng(b: Buffer) {
  return b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
}
export function isPdf(b: Buffer) {
  return b.subarray(0, 5).toString("latin1") === "%PDF-";
}
export function isZip(b: Buffer) {
  return b[0] === 0x50 && b[1] === 0x4b;
}

/** Reads width and height from a PNG or baseline/progressive JPEG header. */
export function imageSize(b: Buffer): { width: number; height: number } {
  if (isPng(b)) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xff) throw new Error("bad jpeg");
    const marker = b[i + 1];
    const len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  throw new Error("no SOF");
}
