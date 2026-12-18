import { expect, test } from "@playwright/test";
import { makeDeterministic, mockGithub } from "./helpers";

const COMPANIES = ["John Deere", "Datahub", "Avod Tech", "ioasys · Suvinil", "GoFlux", "W7M", "Seiren do Brasil"];

test.describe("seção Experience (git log)", () => {
	test.beforeEach(async ({ page }) => {
		await makeDeterministic(page);
		await page.goto("./");
		await page.waitForLoadState("networkidle");
	});

	test("rótulo, prompt de git log e todas as experiências reais", async ({ page }) => {
		const section = page.locator("#experience");
		await expect(section).toContainText("// EXPERIENCE · git log");
		await expect(section).toContainText("git log --oneline --graph");
		const items = section.locator("ol > li");
		await expect(items).toHaveCount(COMPANIES.length);
		for (const company of COMPANIES) await expect(section.locator("ol")).toContainText(company);
	});

	test("a John Deere é o HEAD (único) e vem primeiro, com cargo e datas", async ({ page }) => {
		const items = page.locator("#experience ol > li");
		const first = items.first();
		await expect(first).toContainText("HEAD → main");
		await expect(first).toContainText("Software Engineer — John Deere");
		await expect(first).toContainText("2026");
		await expect(first).toContainText("Present");
		await expect(page.locator("#experience").getByText("HEAD → main")).toHaveCount(1);
	});

	test("blocos vazios não renderizam (John Deere sem métricas e stack)", async ({ page }) => {
		const items = page.locator("#experience ol > li");
		await expect(items.first().getByTestId("exp-metrics")).toHaveCount(0);
		await expect(items.first().getByTestId("exp-stack")).toHaveCount(0);
		await expect(items.nth(1).getByTestId("exp-metrics")).toHaveCount(1);
		await expect(items.nth(1).getByTestId("exp-stack")).toHaveCount(1);
	});

	test("hashes são decorativos (aria-hidden), curtos e estáveis", async ({ page }) => {
		const hash = page.locator("#experience ol > li").first().getByTestId("exp-hash");
		await expect(hash).toHaveAttribute("aria-hidden", "true");
		const text = (await hash.innerText()).trim();
		expect(text).toMatch(/^[0-9a-f]{7}$/);
		await page.reload();
		await page.waitForLoadState("networkidle");
		const again = (await page.locator("#experience ol > li").first().getByTestId("exp-hash").innerText()).trim();
		expect(again).toBe(text);
	});

	test("números de linha decorativos e coluna única alinhada à esquerda", async ({ page }, testInfo) => {
		const lines = page.getByTestId("experience-line-numbers");
		await expect(lines).toHaveAttribute("aria-hidden", "true");
		if (testInfo.project.name === "mobile") await expect(lines).toBeHidden();
		else await expect(lines).toBeVisible();
		const xs = await page
			.locator("#experience ol > li")
			.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().left)));
		expect(new Set(xs).size).toBe(1);
	});

	test("trocar para PT mantém o conteúdo e traduz rótulo e datas", async ({ page }) => {
		await page.getByRole("button", { name: /^PT,/ }).click();
		const section = page.locator("#experience");
		await expect(section).toContainText("// EXPERIÊNCIA · git log");
		await expect(section.locator("ol > li").first()).toContainText("Engenheiro de Software — John Deere");
		await expect(section.locator("ol > li").first()).toContainText("Atualmente");
	});
});

test("prefers-reduced-motion: a entrada suave não anima", async ({ page }) => {
	await mockGithub(page);
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto("./");
	const names = await page
		.locator("#experience .reveal")
		.evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
	expect(names.length).toBeGreaterThan(0);
	for (const name of names) expect(name).toBe("none");
});
