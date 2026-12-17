import path from "path";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const src = (dir: string) => path.resolve(__dirname, "./src", dir);

// https://vite.dev/config/
export default defineConfig({
	plugins: [react(), tailwindcss()],
	resolve: {
		// Aliases por camada FSD (ver docs/architecture.md). Os mesmos mapeamentos
		// existem em tsconfig.app.json, tsconfig.json e eslint.config.js.
		alias: {
			"@/app": src("app"),
			"@/pages": src("pages"),
			"@/widgets": src("widgets"),
			"@/features": src("features"),
			"@/entities": src("entities"),
			"@/shared": src("shared"),
			"@": src("."),
		},
	},
	base: "/M4ciel/",
});
