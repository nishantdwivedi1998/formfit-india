import { expect, test } from "@playwright/test";
import { saveDownload, upload } from "./helpers";

const pages = [
  "",
  "tools/",
  "tools/image-to-kb/",
  "tools/image-compressor/",
  "tools/photo-resizer/",
  "tools/signature-resizer/",
  "tools/image-converter/",
  "tools/image-to-pdf/",
  "tools/pdf-compressor/",
  "tools/pdf-merge/",
  "tools/pdf-split/",
  "tools/pdf-to-jpg/",
  "presets/",
  "guides/",
  "guides/resize-photo-to-50kb/",
  "about/",
  "privacy-policy/",
  "faq/",
];

for (const path of pages) {
  test("no horizontal scrolling at 412px: /" + path, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("mobile menu opens and navigates", async ({ page }) => {
  await page.goto("");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Exam Presets" }).click();
  await expect(page).toHaveURL(/presets\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("presets");
});

test("Exact KB works on a phone-sized screen", async ({ page }) => {
  await page.goto("tools/image-to-kb/");
  await upload(page, "photo.jpg");
  await page.getByRole("button", { name: "20 KB" }).click();
  await page.getByRole("button", { name: /Compress to 20 KB/ }).click();
  await expect(page.getByTestId("final-size")).toBeVisible({ timeout: 45_000 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const { size } = await saveDownload(page, () => page.getByRole("button", { name: "Download" }).click());
  expect(size).toBeLessThanOrEqual(20 * 1024);
});

test("home quick start hands a file to the chosen tool", async ({ page }) => {
  await page.goto("");
  await upload(page, "photo.jpg");
  await page.getByRole("button", { name: /Photo Resizer/ }).click();
  await expect(page).toHaveURL(/photo-resizer/);
  await expect(page.getByText("photo.jpg")).toBeVisible();
});
