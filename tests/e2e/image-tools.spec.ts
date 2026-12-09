import { expect, test } from "@playwright/test";
import { imageSize, isJpeg, isPng, isZip, saveDownload, upload } from "./helpers";

test("image to KB hits a 50 KB limit without going over", async ({ page }) => {
  await page.goto("tools/image-to-kb/");
  await upload(page, "photo.jpg");
  await expect(page.getByText("photo.jpg")).toBeVisible();
  await page.getByLabel("Target size (KB)").fill("50");
  await page.getByRole("button", { name: /Compress to 50 KB/ }).click();
  await expect(page.getByText(/Done\. The file is/)).toBeVisible({ timeout: 45_000 });
  const { size, bytes } = await saveDownload(page, () => page.getByRole("button", { name: "Download" }).click());
  expect(isJpeg(bytes)).toBe(true);
  expect(size).toBeLessThanOrEqual(50 * 1024);
  expect(size).toBeGreaterThan(30 * 1024);
});

test("image to KB with exact dimensions", async ({ page }) => {
  await page.goto("tools/image-to-kb/");
  await upload(page, "photo.jpg");
  await page.getByLabel("Target size (KB)").fill("40");
  await page.getByLabel("Width in pixels").fill("200");
  await page.getByLabel("Height in pixels").fill("230");
  await page.getByRole("switch", { name: "Keep aspect ratio" }).click();
  await page.getByRole("button", { name: /Compress to 40 KB/ }).click();
  await expect(page.getByTestId("final-size")).toBeVisible({ timeout: 45_000 });
  const { size, bytes } = await saveDownload(page, () => page.getByRole("button", { name: "Download" }).click());
  expect(size).toBeLessThanOrEqual(40 * 1024);
  expect(imageSize(bytes)).toEqual({ width: 200, height: 230 });
});

test("image compressor shrinks a photo and reports the real size", async ({ page }) => {
  await page.goto("tools/image-compressor/");
  await upload(page, "photo.jpg");
  await page.getByRole("radio", { name: "Smaller File" }).click();
  await expect(page.getByTestId("output-size")).toBeVisible({ timeout: 30_000 });
  const shown = await page.getByTestId("output-size").innerText();
  const { size, bytes } = await saveDownload(page, () => page.getByRole("button", { name: "Download" }).click());
  expect(isJpeg(bytes)).toBe(true);
  expect(size).toBeLessThan(838_535);
  expect(shown).toMatch(/KB|MB/);
});

test("transparent PNG to JPG asks for a background colour", async ({ page }) => {
  await page.goto("tools/image-compressor/");
  await upload(page, "transparent.png");
  await page.getByRole("radio", { name: "JPG" }).click();
  await expect(page.getByText("Background colour", { exact: true })).toBeVisible();
});

test("photo resizer keeps the aspect ratio", async ({ page }) => {
  await page.goto("tools/photo-resizer/");
  await upload(page, "photo.jpg");
  await page.getByLabel("Width (px)").fill("400");
  await expect(page.getByLabel("Height (px)")).toHaveValue("300");
  await expect(page.getByTestId("output-dimensions")).toContainText("400 × 300 px");
  const { bytes } = await saveDownload(page, () => page.getByRole("button", { name: "Download" }).click());
  expect(imageSize(bytes)).toEqual({ width: 400, height: 300 });
});

test("signature resizer trims, resizes and compresses", async ({ page }) => {
  await page.goto("tools/signature-resizer/");
  await upload(page, "signature.jpg");
  await page.getByRole("button", { name: "Trim whitespace" }).click();
  await expect(page.getByText(/Selected: (?!1200 × 800)/)).toBeVisible();
  await page.getByLabel("Width (px)").fill("140");
  await page.getByLabel("Height (px)").fill("60");
  await page.getByLabel(/Maximum size in KB/).fill("20");
  await page.getByRole("button", { name: "Create signature file" }).click();
  await expect(page.getByTestId("signature-result")).toBeVisible({ timeout: 30_000 });
  const { size, bytes } = await saveDownload(page, () => page.getByRole("button", { name: "Download" }).click());
  expect(imageSize(bytes)).toEqual({ width: 140, height: 60 });
  expect(size).toBeLessThanOrEqual(20 * 1024);
});

test("converter handles a batch and downloads a ZIP", async ({ page }) => {
  await page.goto("tools/image-converter/");
  await upload(page, ["photo.webp", "transparent.png"]);
  await page.getByRole("radio", { name: "PNG" }).click();
  await page.getByRole("button", { name: /Convert 2 files to PNG/ }).click();
  await expect(page.getByText("Done")).toHaveCount(2, { timeout: 30_000 });
  const single = await saveDownload(page, () => page.getByRole("button", { name: "Download", exact: true }).first().click());
  expect(isPng(single.bytes)).toBe(true);
  const zip = await saveDownload(page, () => page.getByRole("button", { name: "Download all as ZIP" }).click());
  expect(isZip(zip.bytes)).toBe(true);
});

test("a text file renamed to .jpg is rejected", async ({ page }) => {
  await page.goto("tools/image-to-kb/");
  await upload(page, "not-an-image.jpg");
  await expect(page.getByRole("alert").filter({ hasText: "Error" })).toContainText("isn't a valid JPG file");
});
