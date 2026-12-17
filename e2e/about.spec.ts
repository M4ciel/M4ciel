import { expect, test } from "@playwright/test";
import { makeDeterministic, mockGithub } from "./helpers";

test.describe("seção About", () => {
	test.beforeEach(async ({ page }) => {
		await makeDeterministic(page);
		await page.goto("./");
		await page.waitForLoadState("networkidle");
	});

	test("rótulo de seção, texto do About e os quatro cartões com todos os itens", async ({ page }) => {
		const about = page.locator("#about");
		await expect(about).toContainText("// ABOUT");
		await expect(about.getByRole("heading", { level: 2 })).toContainText("A brief introduction about me");
		await expect(about).toContainText("Software Engineer at John Deere since June 2026");
		await expect(about.locator('[data-slot="card"]')).toHaveCount(4);
		await expect(about.locator('[data-slot="card"] li')).toHaveCount(12);
	});

	test("sem a ilustração antiga e com números de linha decorativos", async ({ page }, testInfo) => {
		await expect(page.locator("#about img")).toHaveCount(0);
		const lines = page.getByTestId("about-line-numbers");
		await expect(lines).toHaveAttribute("aria-hidden", "true");
		if (testInfo.project.name === "mobile") await expect(lines).toBeHidden();
		else await expect(lines).toBeVisible();
	});

	test("trocar para PT atualiza rótulo e título", async ({ page }) => {
		await page.getByRole("button", { name: /^PT,/ }).click();
		await expect(page.locator("#about")).toContainText("// SOBRE");
		await expect(page.locator("#about")).toContainText("Uma breve introdução sobre mim");
	});
});

test("prefers-reduced-motion: a entrada suave não anima", async ({ page }) => {
	await mockGithub(page);
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto("./");
	const names = await page
		.locator("#about .reveal")
		.evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
	expect(names.length).toBeGreaterThan(0);
	for (const name of names) expect(name).toBe("none");
});
