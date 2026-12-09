import { expect, test } from "@playwright/test";
import { imageSize, saveDownload, upload } from "./helpers";

test("presets are searchable and show the disclaimer", async ({ page }) => {
  await page.goto("presets/");
  await expect(
    page.getByText("Application requirements may change. Always verify the latest instructions on the official application portal."),
  ).toBeVisible();
  await page.getByLabel("Search presets").fill("UPSC");
  await expect(page.getByText("1 preset", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: /UPSC Common Application Form/ })).toBeVisible();
});

test("a preset opens the Exact KB tool with its numbers filled in", async ({ page }) => {
  await page.goto("presets/");
  await page.locator("#ibps-po-xvi").getByRole("link", { name: "Prepare" }).first().click();
  await expect(page).toHaveURL(/image-to-kb/);
  await expect(page.getByText(/Settings loaded from preset/)).toBeVisible();
  await upload(page, "photo.jpg");
  await expect(page.getByLabel("Target size (KB)")).toHaveValue("50");
  await expect(page.getByLabel(/Minimum/)).toHaveValue("20");
  await page.getByRole("button", { name: /Compress to 50 KB/ }).click();
  await expect(page.getByTestId("final-size")).toBeVisible({ timeout: 45_000 });
  const { size, bytes } = await saveDownload(page, () => page.getByRole("button", { name: "Download" }).click());
  expect(imageSize(bytes)).toEqual({ width: 200, height: 230 });
  expect(size).toBeLessThanOrEqual(50 * 1024);
});
