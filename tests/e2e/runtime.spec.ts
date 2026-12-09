import { expect, test } from "@playwright/test";
import { upload } from "./helpers";

test("pages load without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  for (const p of ["", "tools/", "presets/", "guides/compress-signature/", "tools/pdf-to-jpg/"]) {
    const res = await page.goto(p);
    expect(res?.status()).toBe(200);
  }
  expect(errors).toEqual([]);
});

test("image work runs in a Web Worker", async ({ page }) => {
  const workers: string[] = [];
  page.on("worker", (w) => workers.push(w.url()));
  await page.goto("tools/image-to-kb/");
  await upload(page, "photo.jpg");
  await page.getByRole("button", { name: /Compress to/ }).click();
  await expect(page.getByTestId("final-size")).toBeVisible({ timeout: 45_000 });
  expect(workers.length).toBeGreaterThan(0);
});

test("unknown pages return the 404 page", async ({ page }) => {
  const res = await page.goto("no-such-page/");
  expect(res?.status()).toBe(404);
  await expect(page.getByText("Page not found")).toBeVisible();
});
