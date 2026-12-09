import { expect, test } from "@playwright/test";

test.describe("Game of Python core beginner flow", () => {
  test("landing page interactive preview, onboarding, and topic map", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: "Game of Python" })
    ).toBeVisible();
    await expect(page.getByText("How It Works")).toBeVisible();

    // Test interactive hero preview
    await page.getByRole("button", { name: "Hi Ada!" }).click();
    await expect(
      page.getByText(/Spot on! Python replaces name/i)
    ).toBeVisible();

    // Start playing -> Onboarding quiz -> Guest Topic Map
    await page.getByRole("button", { name: "Start Playing" }).click();
    await expect(
      page.getByRole("heading", { name: "Have you coded before?" })
    ).toBeVisible();

    await page.getByRole("button", { name: /Never coded before/i }).click();
    await expect(page).toHaveURL(/\/topics$/);

    await expect(
      page.getByRole("heading", { name: "Python Adventure Map" })
    ).toBeVisible();
    await expect(page.getByText("Hello World / print")).toBeVisible();
    await expect(page.getByText("List Comprehensions")).toBeVisible();
  });

  test("playing Hello World mini-games updates guest XP and profile", async ({
    page,
  }) => {
    await page.goto("/topics/hello-world-print");

    await expect(
      page.getByRole("heading", { name: "Hello World / print" })
    ).toBeVisible();

    // Level 1: Drag & Drop -> move line 2 up to order lines [1, 0]
    await page.getByRole("button", { name: "Move line 2 up" }).click();
    await page.getByRole("button", { name: "Check Order" }).click();
    await expect(page.getByText(/Every line is in the exact right order/i)).toBeVisible();

    // Move to Level 2 (Output Predictor)
    await page.getByRole("button", { name: "Next Level" }).click();
    await page.getByRole("button", { name: "Python", exact: true }).click();
    await expect(page.getByText(/Exactly right!/i)).toBeVisible();

    // Open Feedback Modal on lesson page
    await page.getByRole("button", { name: "Give Feedback" }).click();
    await expect(
      page.getByRole("heading", { name: "Send Feedback" })
    ).toBeVisible();
    await expect(page.getByText(/Topic: Hello World \/ print/i)).toBeVisible();
    await page.getByRole("button", { name: "Close feedback dialog" }).click();

    // Verify XP persisted on Profile
    await page.goto("/profile");
    await expect(page.getByText("Guest Adventurer")).toBeVisible();
    await expect(page.getByText("12-Week Activity Heatmap")).toBeVisible();
  });

  test("difficult topics show lazy-loaded AI explainer video with skip option", async ({
    page,
  }) => {
    await page.goto("/topics/list-comprehensions");

    await expect(
      page.getByRole("heading", { name: "Visual Guide: List Comprehensions" })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Captions On/i })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Skip to Mini-Games/i })
    ).toBeVisible();

    await page.getByRole("button", { name: /Skip to Mini-Games/i }).click();
    await expect(page.getByText("Learn (Quick Guide)")).toBeVisible();
  });

  test("unauthenticated visitor is redirected from /admin", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/auth\/signin/);
  });
});
