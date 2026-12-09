import { test, expect } from "@playwright/test";
import { tower } from "../src/data/nitaara.data";

test.describe("3D hero (Track C)", () => {
  test("the landing page opens on the interactive 3D tower", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    await page.goto("/");
    const hero = page.getByTestId("hero3d");
    await expect(hero).toHaveAttribute("data-ready", "true", {
      timeout: 20000,
    });
    await expect(hero.locator("canvas")).toBeVisible();
    await expect(page.getByTestId("hero3d-illustrative")).toContainText(
      "Illustrative 3D model",
    );
    await expect(
      page.getByRole("button", { name: "3D Model" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#towerImg")).toHaveCount(0);

    expect(consoleErrors).toEqual([]);
  });

  test("hovering a floor highlights it and shows the floor tag", async ({
    page,
  }, info) => {
    test.skip(
      info.project.name !== "desktop-1440",
      "pointer hover is a desktop interaction",
    );
    await page.goto("/");
    await expect(page.getByTestId("hero3d")).toHaveAttribute(
      "data-ready",
      "true",
      { timeout: 20000 },
    );
    await page.waitForTimeout(2800);

    const pt = await page.evaluate(() =>
      (
        window as unknown as {
          __tower3d: { floorPoint: (i: number) => { x: number; y: number } };
        }
      ).__tower3d.floorPoint(11),
    );
    await page.mouse.move(pt.x + 24, pt.y);
    await expect(page.locator("#floorTag")).toContainText("12");
    await expect(page.locator("#floorTag")).toContainText("₹1.85 Cr");
  });

  test("clicking a floor opens its plan with the existing unit panel", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByTestId("hero3d")).toHaveAttribute(
      "data-ready",
      "true",
      { timeout: 20000 },
    );
    await page.waitForTimeout(2800);

    const pt = await page.evaluate(() =>
      (
        window as unknown as {
          __tower3d: { floorPoint: (i: number) => { x: number; y: number } };
        }
      ).__tower3d.floorPoint(11),
    );
    await page.mouse.click(pt.x, pt.y);
    // Touch and portrait layouts select on the first tap and enter on the second.
    if ((await page.locator("#app").getAttribute("data-view")) === "tower") {
      await page.mouse.click(pt.x, pt.y);
    }
    await expect(page.locator("#app")).toHaveAttribute("data-view", "unit", {
      timeout: 8000,
    });
    await expect(page.locator("#unitPanel #pEyebrow")).toContainText(
      "Floor 12",
    );
  });

  test("the floor list and keyboard cover every floor", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("hero3d")).toHaveAttribute("data-ready", "true", { timeout: 20000 });
    const list = page.getByTestId("floor-list");
    await expect(list.getByRole("button")).toHaveCount(tower.totalFloors);
    await page.locator("body").click({ position: { x: 4, y: 4 } });
    await page.keyboard.press("End");
    await expect(page.locator(".visually-hidden")).toHaveText(`Floor ${tower.totalFloors} selected`);
    await page.keyboard.press("Home");
    await expect(page.locator(".visually-hidden")).toHaveText("Floor 1 selected");
  });

  test("the builder render stays one click away", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Builder Render" }).click();
    await expect(page.locator("#towerImg")).toBeVisible();
    await expect(page.locator("#bands .band")).toHaveCount(tower.totalFloors);
  });

  test("falls back to the builder render when WebGL is unavailable", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      // @ts-expect-error -- narrowing the overloads is not useful here
      HTMLCanvasElement.prototype.getContext = function (
        type: string,
        ...args: unknown[]
      ) {
        if (
          type === "webgl" ||
          type === "webgl2" ||
          type === "experimental-webgl"
        )
          return null;
        // @ts-expect-error -- forwarding to the original overloads
        return original.call(this, type, ...args);
      };
    });
    await page.goto("/");
    await expect(page.locator("#towerImg")).toBeVisible();
    await expect(page.getByTestId("hero3d")).toHaveCount(0);
  });
});
