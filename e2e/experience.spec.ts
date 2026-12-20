import { expect, test } from "@playwright/test";
import { makeDeterministic } from "./helpers";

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

	test("coluna única alinhada à esquerda", async ({ page }) => {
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

	test("HEAD aberto, demais fechados; o cabeçalho abre por teclado e loga git.show", async ({ page }) => {
		const items = page.locator("#experience ol > li");
		const header = (n: number) => items.nth(n).getByRole("button");
		await expect(header(0)).toHaveAttribute("aria-expanded", "true");
		for (let i = 1; i < COMPANIES.length; i++) await expect(header(i)).toHaveAttribute("aria-expanded", "false");
		await expect(items.nth(1).getByTestId("exp-diff")).toBeHidden();

		const hash = (await items.nth(1).getByTestId("exp-hash").innerText()).trim();
		await header(1).focus();
		await page.keyboard.press("Enter");
		await expect(header(1)).toHaveAttribute("aria-expanded", "true");
		await expect(items.nth(1).getByTestId("exp-diff")).toBeVisible();
		await expect(page.getByTestId("debug-terminal")).toContainText(`git.show  ${hash}`);
		await page.keyboard.press("Space");
		await expect(items.nth(1).getByTestId("exp-diff")).toBeHidden();
	});

	test("diff: arquivos, linhas + vindas do texto, métricas e contagem; nenhuma linha - inventada", async ({ page }) => {
		const datahub = page.locator("#experience ol > li").nth(1);
		await datahub.getByRole("button").click();
		for (const path of ["career.md", "airflow/dags.py", "pipelines.py", "results.log"]) {
			await expect(datahub).toContainText(path);
		}
		await expect(datahub.locator("li[data-sign='+']")).toHaveCount(4);
		await expect(datahub.getByTestId("exp-metrics").locator("li")).toHaveCount(3);
		await expect(datahub.getByTestId("exp-stats")).toHaveText("+7-0");
		await expect(page.locator("#experience li[data-sign='-']")).toHaveCount(0);
		await expect(datahub.getByRole("button")).toHaveAccessibleName(/7 lines added, 0 lines removed/);
	});

	test("GoFlux aparece como FullStack Developer, em pt e en", async ({ page }) => {
		const goflux = page.locator("#experience ol > li").nth(4);
		await expect(goflux).toContainText("FullStack Developer — GoFlux");
		await expect(goflux.getByRole("button")).not.toContainText("Tech Lead");
		await page.getByRole("button", { name: /^PT,/ }).click();
		await expect(goflux).toContainText("Desenvolvedor FullStack — GoFlux");
	});

	test("John Deere tem uma única linha, sem arquivo vazio", async ({ page }) => {
		const head = page.locator("#experience ol > li").first();
		await expect(head.locator("li[data-sign]")).toHaveCount(1);
		await expect(head).toContainText("software.ts");
		await expect(head).not.toContainText("career.md");
		await expect(head.getByTestId("exp-stats")).toHaveText("+1-0");
	});
});
