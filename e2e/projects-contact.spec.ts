import { expect, test } from "@playwright/test";
import { makeDeterministic } from "./helpers";

test("falha da API mostra só a mensagem traduzida, sem texto técnico nem 'carregando'", async ({ page }) => {
	await page.route("https://api.github.com/users/*/repos*", (route) => route.fulfill({ status: 500, body: "x" }));
	await page.goto("./");
	const section = page.locator("#projects");
	await expect(section).toContainText("We couldn't load the projects", { timeout: 15_000 });
	await expect(section).not.toContainText("Failed to fetch");
	await expect(section).not.toContainText("Loading projects");
});

test.describe("Projects, Contact e Footer", () => {
	test.beforeEach(async ({ page }) => {
		await makeDeterministic(page);
		await page.goto("./");
		await page.waitForLoadState("networkidle");
	});

	test("projetos públicos aparecem e o filtro por tópico funciona", async ({ page }) => {
		const section = page.locator("#projects");
		await expect(section).toContainText("// PROJECTS · projects.tsx");
		await expect(section.locator('[data-slot="card"]')).toHaveCount(3);
		await expect(section).not.toContainText("repo-privado-exemplo");
		await section.getByRole("button", { name: "golang", exact: true }).click();
		await expect(section.getByRole("button", { name: "golang", exact: true })).toHaveAttribute("aria-pressed", "true");
		await expect(section.locator('[data-slot="card"]')).toHaveCount(1);
		await expect(section).toContainText("projeto-exemplo-api");
	});

	test("formulário: rótulos ligados aos campos e erros acessíveis", async ({ page }) => {
		const form = page.locator("#contact form");
		await expect(form.getByLabel("Name")).toBeVisible();
		await form.getByRole("button", { name: "Send message" }).click();
		await expect(form.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
		await expect(form.getByLabel("Email")).toHaveAccessibleDescription("Provide a valid email address.");
	});

	test("atalhos de contato e rodapé com os links", async ({ page }) => {
		const contact = page.locator("#contact");
		await expect(contact.getByText("Shortcuts", { exact: true })).toBeVisible();
		await expect(contact.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", /linkedin\.com\/in\/caio-maciel/);
		await expect(contact.getByRole("link", { name: "Email" })).toHaveAttribute("href", /^mailto:/);
		await expect(page.locator("footer").getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/M4ciel");
		await expect(page.locator("footer")).toContainText("Caio Maciel");
	});
});
