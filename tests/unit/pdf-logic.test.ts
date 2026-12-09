import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { describeGroup, flattenRanges, parseRanges } from "@/lib/pdf/ranges";
import { extractPages, loadPdf, mergePdfs, optimizePdf } from "@/lib/pdf/pdf-lib";
import { pageSizeFor, placeImage } from "@/lib/pdf/layout";
import { runQueue } from "@/lib/queue";

const fixture = (n: string) => new Uint8Array(readFileSync(new URL("../fixtures/" + n, import.meta.url)));

describe("parseRanges", () => {
  it("parses pages and ranges", () => {
    expect(parseRanges("1-3, 5, 8-", 9)).toEqual([[0, 1, 2], [4], [7, 8]]);
    expect(flattenRanges(parseRanges("3, 1-2, 2", 5))).toEqual([0, 1, 2]);
    expect(describeGroup([4])).toBe("page 5");
  });
  it("rejects bad input with readable messages", () => {
    expect(() => parseRanges("", 3)).toThrow(/Enter the pages/);
    expect(() => parseRanges("2-9", 3)).toThrow("This PDF has only 3 pages.");
    expect(() => parseRanges("3-1", 3)).toThrow(/backwards/);
    expect(() => parseRanges("a", 3)).toThrow(/not a valid/);
    expect(() => parseRanges("0", 3)).toThrow(/start at 1/);
  });
});

describe("pdf-lib helpers", () => {
  it("merges in order", async () => {
    const merged = await mergePdfs([fixture("two-pages.pdf"), fixture("three-pages.pdf")]);
    expect((await loadPdf(merged)).getPageCount()).toBe(5);
  });
  it("extracts pages", async () => {
    const doc = await loadPdf(fixture("three-pages.pdf"));
    const out = await extractPages(doc, [0, 2]);
    expect((await loadPdf(out)).getPageCount()).toBe(2);
  });
  it("detects password-protected files", async () => {
    await expect(loadPdf(fixture("encrypted.pdf"))).rejects.toThrow(/password-protected/);
  });
  it("rejects files that aren't PDFs", async () => {
    await expect(loadPdf(new TextEncoder().encode("%PDF-1.4 garbage"))).rejects.toThrow(/could not be read/);
  });
  it("optimises without losing pages", async () => {
    const buf = fixture("three-pages.pdf");
    const out = await optimizePdf(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer);
    expect((await loadPdf(out)).getPageCount()).toBe(3);
  });
});

describe("image to PDF layout", () => {
  const layout = { pageSize: "a4" as const, orientation: "auto" as const, margin: "small" as const, fit: "fit" as const };
  it("turns the page for landscape images", () => {
    const p = pageSizeFor({ width: 1600, height: 1200 }, layout);
    expect(Math.round(p.width)).toBe(842);
    expect(Math.round(p.height)).toBe(595);
  });
  it("keeps the image inside the margins", () => {
    const page = pageSizeFor({ width: 1000, height: 1000 }, layout);
    const r = placeImage({ width: 1000, height: 1000 }, page, layout);
    expect(r.x).toBeGreaterThanOrEqual(18);
    expect(r.x + r.width).toBeLessThanOrEqual(page.width - 18 + 1e-6);
  });
  it("uses image dimensions for the original page size", () => {
    expect(pageSizeFor({ width: 960, height: 480 }, { ...layout, pageSize: "original" })).toEqual({ width: 720, height: 360 });
  });
});

describe("runQueue", () => {
  it("never exceeds the concurrency limit and stops on abort", async () => {
    let active = 0;
    let peak = 0;
    const done: number[] = [];
    const c = new AbortController();
    await runQueue(
      [1, 2, 3, 4, 5, 6],
      async (n) => {
        active++;
        peak = Math.max(peak, active);
        await new Promise((r) => setTimeout(r, 5));
        done.push(n);
        active--;
        if (n === 3) c.abort();
      },
      { concurrency: 2, signal: c.signal },
    );
    expect(peak).toBeLessThanOrEqual(2);
    expect(done.length).toBeLessThan(6);
  });
});
