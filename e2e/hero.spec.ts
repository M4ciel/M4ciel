import { expect, test } from "@playwright/test";
import { mockGithub } from "./helpers";

test.beforeEach(async ({ page }) => {
	await mockGithub(page);
	await page.goto("./");
});

test("guias: valores medidos, decorativas, plenas no load e discretas depois", async ({ page }) => {
	const guides = page.getByTestId("name-guides");
	const overlay = guides.locator(".name-guides__overlay");
	const { width, height } = await page
		.locator("#hero h1")
		.evaluate((el: HTMLElement) => ({ width: el.offsetWidth, height: el.offsetHeight }));
	await expect(page.getByTestId("guides-size")).toHaveText(`${width} × ${height}`);
	await expect(overlay).toHaveCSS("opacity", "1");
	await expect(overlay).toHaveCSS("opacity", "0.3", { timeout: 6000 });
	await expect(page.locator("#hero h1")).toHaveAccessibleName("Caio Maciel");
});

test("sem overflow horizontal, inclusive em 320px", async ({ page }) => {
	for (const width of [320, page.viewportSize()!.width]) {
		await page.setViewportSize({ width, height: 844 });
		await expect(page.getByTestId("guides-size")).toBeAttached();
		const overflow = await page.evaluate(() =>
			Math.max(
				...[...document.querySelectorAll("#hero *:not(canvas)")].map(
					(el) => el.getBoundingClientRect().right,
				),
			) - document.documentElement.clientWidth,
		);
		expect(overflow).toBeLessThanOrEqual(0);
	}
});

test("abas da foto: teclado, mesma altura e perfil em json", async ({ page }) => {
	const webp = page.getByRole("tab", { name: "profile.webp" });
	const json = page.getByRole("tab", { name: "profile.json" });
	const frame = page.locator("#hero [role='tablist'] + div");
	await expect(webp).toHaveAttribute("aria-selected", "true");
	const before = (await frame.boundingBox())!.height;

	await webp.focus();
	await page.keyboard.press("ArrowRight");
	await expect(json).toBeFocused();
	await expect(json).toHaveAttribute("aria-selected", "true");
	const panel = page.getByRole("tabpanel");
	for (const value of ["Caio Maciel", "John Deere", "2018", '["Node", "NestJS", "React", "Python"]']) {
		await expect(panel).toContainText(value);
	}
	expect((await frame.boundingBox())!.height).toBe(before);
	expect(await panel.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(0);
	await page.keyboard.press("Home");
	await expect(webp).toBeFocused();
});

test("a foto ganha cor no hover", async ({ page }, testInfo) => {
	test.skip(testInfo.project.name === "mobile", "sem hover no toque");
	const photo = page.locator("#hero img[alt='Caio Maciel']");
	await expect(photo).toHaveCSS("filter", /grayscale\(1\)|grayscale\(100%\)/);
	await photo.hover();
	await expect(photo).toHaveCSS("filter", /grayscale\(0\)|grayscale\(0%\)/);
});
