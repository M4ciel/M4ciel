import { expect, test, type Page } from "@playwright/test";
import { mockGithub } from "./helpers";

const column = (page: Page) => page.getByTestId("line-numbers");

/** A sequência é 1..N, e a coluna vai do topo ao fim da página em passo de 20px. */
async function expectContinuous(page: Page) {
	await expect(column(page)).toHaveCount(1);
	await expect
		.poll(() =>
			column(page).evaluate((el) => {
				const numbers = (el.textContent ?? "").split("\n").map(Number);
				const box = el.getBoundingClientRect();
				const page = el.parentElement!.getBoundingClientRect();
				const padding = parseFloat(getComputedStyle(el).paddingTop);
				const range = document.createRange();
				range.selectNodeContents(el);
				const textHeight = range.getBoundingClientRect().height;
				return {
					sequence: numbers.every((value, index) => value === index + 1),
					wholePage: Math.abs(box.top - page.top) < 1 && Math.abs(box.bottom - page.bottom) < 1,
					// sem buraco no fim nem número cortado
					filled: box.height - padding - numbers.length * 20 >= 0 && box.height - padding - numbers.length * 20 < 20,
					step: Math.abs(textHeight - numbers.length * 20) < 20,
				};
			}),
		)
		.toEqual({ sequence: true, wholePage: true, filled: true, step: true });
}

test.beforeEach(async ({ page }) => {
	await mockGithub(page);
	await page.goto("./");
	await expect(page.locator("#projects h3").first()).toBeAttached();
});

test("numeração única e contínua, que acompanha idioma, abas, filtro e largura", async ({ page }, testInfo) => {
	await expect(column(page)).toHaveAttribute("aria-hidden", "true");
	if (testInfo.project.name === "mobile") return expect(column(page)).toBeHidden();
	await expectContinuous(page);

	await page.getByRole("button", { name: /^PT,/ }).click();
	await expectContinuous(page);
	await page.getByRole("tab", { name: "profile.json" }).click();
	await expectContinuous(page);
	await page.locator("#projects").getByRole("button").nth(1).click();
	await expectContinuous(page);
	await page.setViewportSize({ width: 1100, height: 700 });
	await expectContinuous(page);
});

test("sem linha divisória entre hero e about nem antes do footer", async ({ page }) => {
	await expect(page.locator("#hero")).toHaveCSS("border-bottom-width", "0px");
	await expect(page.locator("footer")).toHaveCSS("border-top-width", "0px");
});
