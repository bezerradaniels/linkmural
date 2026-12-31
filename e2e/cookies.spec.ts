import { expect, type Page, test } from "@playwright/test";

test.use({ storageState: { cookies: [], origins: [] } });

const TRACKERS =
  /googletagmanager|google-analytics|doubleclick|googleadservices|facebook|tiktok/;

/** Records third-party tags without letting them leave the machine. */
async function watchTrackers(page: Page) {
  const hits: string[] = [];
  await page.route(TRACKERS, (route) => {
    hits.push(route.request().url());
    return route.fulfill({ contentType: "text/javascript", body: "" });
  });
  return hits;
}

test("tags load only after accepting, and stop after refusing", async ({
  page,
}) => {
  const hits = await watchTrackers(page);
  await page.goto("/", { waitUntil: "networkidle" });
  const notice = page.getByRole("region", { name: "Aviso de cookies" });
  await expect(notice).toBeVisible();
  expect(hits).toEqual([]);

  await notice.getByRole("button", { name: "Aceitar" }).click();
  await expect(notice).toBeHidden();
  await expect.poll(() => hits.length).toBeGreaterThan(0);

  await page.getByRole("button", { name: "Preferências de cookies" }).click();
  hits.length = 0;
  await Promise.all([
    page.waitForEvent("load"),
    notice.getByRole("button", { name: "Recusar" }).click(),
  ]);
  await page.waitForLoadState("networkidle");
  await expect(notice).toBeHidden();
  expect(hits).toEqual([]);
});

test("refusing is remembered on the login page", async ({ page }) => {
  const hits = await watchTrackers(page);
  await page.goto("/entrar", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Recusar" }).click();
  await page.reload({ waitUntil: "networkidle" });
  await expect(
    page.getByRole("region", { name: "Aviso de cookies" }),
  ).toBeHidden();
  expect(hits).toEqual([]);
});
