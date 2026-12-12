import { defineConfig } from "nitro";
import { resolve } from "node:path";

const root = (p: string) => resolve(import.meta.dirname, p);

export default defineConfig({
	serverDir: "./server",
	alias: {
		"@db": root("db"),
		"@sim": root("../../packages/sim/src/index.ts"),
		"@utils": root("utils"),
	},
	plugins: ["plugins/scheduler.ts"],
});
