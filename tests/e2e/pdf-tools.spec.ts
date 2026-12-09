import { expect, test } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { isJpeg, isPdf, isZip, saveDownload, upload } from "./helpers";

test("merge two PDFs in the chosen order", async ({ page }) => {
  await page.goto("tools/pdf-merge/");
  await upload(page, ["two-pages.pdf", "three-pages.pdf"]);
  await expect(page.getByText("2 pages ·")).toBeVisible();
  await expect(page.getByText("3 pages ·")).toBeVisible();
  // move the 3-page file to the top
  await page.getByRole("button", { name: "Move up" }).nth(1).click();
  await page.getByRole("button", { name: /Merge 2 PDFs/ }).click();
  await expect(page.getByTestId("merge-result")).toContainText("5 pages");
  const { bytes } = await saveDownload(page, () => page.getByRole("button", { name: "Download merged PDF" }).click());
  expect(isPdf(bytes)).toBe(true);
  const doc = await PDFDocument.load(bytes);
  expect(doc.getPageCount()).toBe(5);
});

test("password-protected PDFs are flagged", async ({ page }) => {
  await page.goto("tools/pdf-merge/");
  await upload(page, ["encrypted.pdf", "two-pages.pdf"]);
  await expect(page.getByText("This PDF appears to be password-protected")).toBeVisible();
});

test("split extracts selected pages and ranges", async ({ page }) => {
  await page.goto("tools/pdf-split/");
  await upload(page, "three-pages.pdf");
  await expect(page.getByTestId("page-count")).toContainText("3 pages");
  await page.getByRole("textbox", { name: "Pages" }).fill("1, 3");
  await page.getByRole("button", { name: "Split PDF" }).click();
  const one = await saveDownload(page, () => page.getByTestId("split-results").getByRole("button", { name: "Download" }).click());
  expect((await PDFDocument.load(one.bytes)).getPageCount()).toBe(2);

  await page.getByRole("radio", { name: /Every page/ }).click();
  await page.getByRole("button", { name: "Split PDF" }).click();
  await expect(page.getByTestId("split-results").locator("li")).toHaveCount(3);
  const zip = await saveDownload(page, () => page.getByRole("button", { name: "Download all as ZIP" }).click());
  expect(isZip(zip.bytes)).toBe(true);
});

test("split rejects an out-of-range page", async ({ page }) => {
  await page.goto("tools/pdf-split/");
  await upload(page, "three-pages.pdf");
  await page.getByRole("textbox", { name: "Pages" }).fill("2-9");
  await page.getByRole("button", { name: "Split PDF" }).click();
  await expect(page.getByText("This PDF has only 3 pages.")).toBeVisible();
});

test("PDF to JPG renders pages with PDF.js", async ({ page }) => {
  await page.goto("tools/pdf-to-jpg/");
  await upload(page, "three-pages.pdf");
  await page.getByRole("textbox", { name: /Pages/ }).fill("1-2");
  await page.getByRole("radio", { name: "72 DPI" }).click();
  await page.getByRole("button", { name: "Convert to JPG" }).click();
  await expect(page.getByTestId("page-images").locator("li")).toHaveCount(2, { timeout: 30_000 });
  const img = await saveDownload(page, () => page.getByTestId("page-images").getByRole("button", { name: "Download" }).first().click());
  expect(isJpeg(img.bytes)).toBe(true);
  expect(img.download.suggestedFilename()).toBe("three-pages-page-1.jpg");
});

test("PDF compressor makes a scanned PDF smaller in image mode", async ({ page }) => {
  await page.goto("tools/pdf-compressor/");
  await upload(page, "scanned.pdf");
  await page.getByRole("radio", { name: "Rebuild as images" }).click();
  await page.getByRole("radio", { name: /Strong/ }).click();
  await page.getByRole("button", { name: "Compress PDF" }).click();
  await expect(page.getByText(/The PDF is .* smaller/)).toBeVisible({ timeout: 45_000 });
  const { size, bytes } = await saveDownload(page, () => page.getByRole("button", { name: "Download compressed PDF" }).click());
  expect(isPdf(bytes)).toBe(true);
  expect(size).toBeLessThan(839_654);
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);
});

test("image to PDF builds a multi-page A4 document", async ({ page }) => {
  await page.goto("tools/image-to-pdf/");
  await upload(page, ["photo.jpg", "signature.jpg", "transparent.png"]);
  await expect(page.getByRole("img", { name: "Page layout preview" })).toBeVisible();
  await page.getByRole("button", { name: "Rotate signature.jpg" }).click();
  await page.getByRole("button", { name: /Create PDF \(3 pages\)/ }).click();
  await expect(page.getByTestId("pdf-result")).toBeVisible({ timeout: 30_000 });
  const { bytes } = await saveDownload(page, () => page.getByRole("button", { name: "Download PDF" }).click());
  const doc = await PDFDocument.load(bytes);
  expect(doc.getPageCount()).toBe(3);
  const { width, height } = doc.getPage(0).getSize();
  // photo is landscape, so with Auto orientation the first page is landscape A4
  expect(Math.round(width)).toBe(842);
  expect(Math.round(height)).toBe(595);
});
