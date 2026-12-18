import { expect, test } from "@playwright/test";
import { mockGithub } from "./helpers";

test("título, descrição e lang seguem o idioma; og image existe", async ({ page }) => {
	await mockGithub(page);
	await page.addInitScript(() => localStorage.setItem("i18nextLng", "pt"));
	await page.goto("./");
	const description = page.locator('meta[name="description"]');
	await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
	await expect(page).toHaveTitle("Caio Maciel · Engenheiro de Software");
	await expect(description).toHaveAttribute("content", /Engenheiro de Software/);

	await page.getByRole("button", { name: /^EN,/ }).first().click();
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(page).toHaveTitle("Caio Maciel · Software Engineer");
	await expect(description).toHaveAttribute("content", /Software Engineer/);

	const og = await page.request.get("./og.png");
	expect(og.ok()).toBe(true);
	expect(og.headers()["content-type"]).toBe("image/png");
});
