import { execFileSync } from "node:child_process";
import { access, copyFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const feedPath = resolve(root, "dist/posts.json");
const shioriRoot = resolve(
	process.env.SHIORI_DIR || resolve(root, "../Shiori"),
);
const shioriSnapshot = resolve(shioriRoot, "src/posts-index.json");
const shioriSyncScript = resolve(shioriRoot, "scripts/sync-blog.mjs");

async function exists(path) {
	try {
		await access(path);
		return true;
	} catch {
		return false;
	}
}

async function main() {
	if (!(await exists(feedPath))) {
		console.error(
			"Missing dist/posts.json. Run `pnpm build` (or `./node_modules/.bin/astro build`) first.",
		);
		process.exit(1);
	}

	if (!(await exists(shioriRoot))) {
		console.error(
			`Shiori repo not found at ${shioriRoot}. Set SHIORI_DIR=/path/to/Shiori to sync locally.`,
		);
		process.exit(1);
	}

	await copyFile(feedPath, shioriSnapshot);
	console.log(`Synced feed snapshot -> ${shioriSnapshot}`);

	if (await exists(shioriSyncScript)) {
		execFileSync(
			process.execPath,
			[shioriSyncScript, "--file", feedPath, "--build"],
			{
				cwd: shioriRoot,
				stdio: "inherit",
			},
		);
	}
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
