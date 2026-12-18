import { expect, test } from "@playwright/test";
import { makeDeterministic, mockGithub } from "./helpers";

const TECHS = [
	"Apache Airflow", "Airbyte", "dbt", "BigQuery", "PostgreSQL", "Data Lakes", "Python", "Golang",
	"NestJS", "Next.js", "TypeScript", "React", "Laravel", "MySQL", ".NET", "Vue.js",
];

test.describe("Techs e Data journey", () => {
	test.beforeEach(async ({ page }) => {
		await makeDeterministic(page);
		await page.goto("./");
		await page.waitForLoadState("networkidle");
	});

	test("as 16 tecnologias aparecem como dependencies, com anos e KPIs", async ({ page }) => {
		const section = page.locator("#techs");
		await expect(section).toContainText("// TECHS · dependencies");
		await expect(section.getByTestId("tech")).toHaveCount(TECHS.length);
		for (const name of TECHS) {
			await expect(section.getByRole("button", { name, exact: true })).toHaveCount(1);
		}
		await expect(section).toContainText("+8");
		await expect(section.getByTestId("kpi")).toHaveCount(3);
	});

	test("abrir uma dependência mostra o estudo de caso e Esc fecha", async ({ page }) => {
		await page.locator("#techs").getByRole("button", { name: "Vue.js", exact: true }).click();
		const dialog = page.getByRole("dialog");
		await expect(dialog).toContainText("Vue.js frontend for live streams");
		await expect(dialog).toContainText("Jul/2020 – Aug/2021");
		await page.keyboard.press("Escape");
		await expect(dialog).toHaveCount(0);
	});

	test("data journey: três etapas em ordem e quatro ferramentas com todas as tags", async ({ page }) => {
		const section = page.locator("#data-journey");
		await expect(section).toContainText("// DATA JOURNEY · journey.sql");
		await expect(section.getByTestId("stage")).toHaveCount(3);
		await expect(section.getByTestId("stage").first()).toContainText("Airbyte + Airflow");
		await expect(section.getByTestId("tool")).toHaveCount(4);
		await expect(section.getByTestId("tool").locator("ul > li")).toHaveCount(12);
	});

	test("trocar para PT traduz rótulos e grupos", async ({ page }) => {
		await page.getByRole("button", { name: /^PT,/ }).click();
		await expect(page.locator("#techs")).toContainText("// TECNOLOGIAS · dependencies");
		await expect(page.locator("#techs")).toContainText("linguagens");
		await expect(page.locator("#data-journey")).toContainText("// JORNADA DE DADOS · journey.sql");
	});
});

test("prefers-reduced-motion: o sinal do pipeline fica parado", async ({ page }) => {
	await mockGithub(page);
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto("./");
	const names = await page
		.locator(".journey-connector")
		.evaluateAll((els) => els.map((el) => getComputedStyle(el, "::after").animationName));
	expect(names.length).toBe(2);
	for (const name of names) expect(name).toBe("none");
});
