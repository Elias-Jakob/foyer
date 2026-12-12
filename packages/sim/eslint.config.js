import { dirname, relative, resolve, sep, isAbsolute } from "node:path";
import { readFileSync } from "node:fs";
import tseslint from "typescript-eslint";

const pkgRoot = import.meta.dirname;
const pkg = JSON.parse(readFileSync(resolve(pkgRoot, "package.json"), "utf8"));
const declared = new Set([
	...Object.keys(pkg.dependencies ?? {}),
	...Object.keys(pkg.devDependencies ?? {}),
]);

// Bare specifier -> package name: "a/b" -> "a", "@s/a/b" -> "@s/a".
const packageName = (spec) => spec.split("/").slice(0, spec.startsWith("@") ? 2 : 1).join("/");

// The simulation must stay self-contained: no relative import may leave packages/sim,
// and bare imports must be packages declared in this package.json. That also catches
// the game service's aliases (@utils, @db, @core) and Drizzle.
const noOutsideImports = {
	meta: {
		type: "problem",
		messages: {
			outside: "'{{spec}}' points outside packages/sim.",
			undeclared: "'{{spec}}' is not declared in packages/sim/package.json.",
		},
		schema: [],
	},
	create(context) {
		const check = (node) => {
			const source = node.source;
			if (!source || source.type !== "Literal" || typeof source.value !== "string") return;
			const spec = source.value;
			if (spec.startsWith(".") || isAbsolute(spec)) {
				const target = resolve(dirname(context.filename), spec);
				const rel = relative(pkgRoot, target);
				if (rel.startsWith(".." + sep) || rel === ".." || isAbsolute(rel))
					context.report({ node: source, messageId: "outside", data: { spec } });
			} else if (!spec.startsWith("node:") && !declared.has(packageName(spec))) {
				context.report({ node: source, messageId: "undeclared", data: { spec } });
			}
		};
		return {
			ImportDeclaration: check,
			ImportExpression: check,
			ExportNamedDeclaration: check,
			ExportAllDeclaration: check,
		};
	},
};

export default tseslint.config(
	{ ignores: ["node_modules/**", "eslint.config.js"] },
	{
		files: ["**/*.ts"],
		languageOptions: { parser: tseslint.parser },
		plugins: { sim: { rules: { "no-outside-imports": noOutsideImports } } },
		rules: { "sim/no-outside-imports": "error" },
	},
);
