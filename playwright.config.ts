import { defineConfig } from "@playwright/test";

const PORT = 4173;

export default defineConfig({
	testDir: "./e2e",
	outputDir: "./test-results",
	reporter: [["list"]],
	timeout: 180_000,
	fullyParallel: false,
	workers: 1,
	use: {
		baseURL: `http://localhost:${PORT}/M4ciel/`,
		colorScheme: "dark",
	},
	projects: [
		{
			name: "desktop",
			use: { browserName: "chromium", viewport: { width: 1440, height: 900 } },
		},
		{
			name: "mobile",
			use: {
				browserName: "chromium",
				viewport: { width: 390, height: 844 },
				hasTouch: true,
				isMobile: true,
			},
		},
	],
	webServer: {
		command: `npm run dev -- --port ${PORT} --strictPort`,
		url: `http://localhost:${PORT}/M4ciel/`,
		reuseExistingServer: true,
		timeout: 60_000,
	},
});
