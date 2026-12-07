// Screenshot pages or single figures of the book, each run in its own headless
// browser, so several agents can take screenshots at the same time without sharing
// the Playwright MCP browser.
//
//   node shot.mjs <baseURL> <outDir> <path> [<path> …]
//
// Env knobs:
//   W, H      viewport (default 1280×900; phone: W=390 H=844)
//   FULL=1    full-page screenshot
//   SCROLL=n  scroll to y=n first (3D figures initialise when scrolled into view)
//   FIG=1.5.3 screenshot only the <figure> captioned "Figure 1.5.3" (scrolled into view)
//   WAIT=ms   settle time after load/scroll (default 1500)
//   SUFFIX=s  appended to the file name, e.g. -mobile
//   REDUCED=1 emulate prefers-reduced-motion: reduce
//
// Prints one line per shot: the PNG path, the page's horizontal overflow in px,
// and any console errors / page errors seen. Exit code 1 if any page errored.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

function loadPlaywright() {
	const roots = [
		process.cwd() + '/',
		join(homedir(), '.local/lib/node_modules/@playwright/mcp/'),
		join(homedir(), '.local/lib/node_modules/'),
		'/usr/local/lib/node_modules/@playwright/mcp/',
		'/usr/lib/node_modules/@playwright/mcp/'
	];
	for (const r of roots) {
		for (const name of ['playwright', 'playwright-core']) {
			try {
				return createRequire(r)(name);
			} catch {}
		}
	}
	console.error('shot.mjs: no playwright found (looked in the repo and the global @playwright/mcp install)');
	process.exit(2);
}

const [base, outDir, ...paths] = process.argv.slice(2);
if (!base || !outDir || paths.length === 0) {
	console.error('usage: node shot.mjs <baseURL> <outDir> <path> [<path> …]');
	process.exit(2);
}
const env = process.env;
const W = +(env.W || 1280);
const H = +(env.H || 900);
const WAIT = +(env.WAIT || 1500);

const { chromium } = loadPlaywright();
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let failed = false;
for (const p of paths) {
	const ctx = await browser.newContext({
		viewport: { width: W, height: H },
		reducedMotion: env.REDUCED ? 'reduce' : 'no-preference'
	});
	const page = await ctx.newPage();
	const errors = [];
	page.on('console', (m) => m.type() === 'error' && errors.push('console: ' + m.text()));
	page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
	const url = base.replace(/\/$/, '') + p;
	await page.goto(url, { waitUntil: 'networkidle' });
	const slug = p.replace(/^\/|\/$/g, '').replace(/\//g, '_') || 'index';
	let file;
	if (env.FIG) {
		const fig = page.locator('figure.figure', { hasText: `Figure ${env.FIG}` }).first();
		await fig.scrollIntoViewIfNeeded();
		await page.waitForTimeout(WAIT);
		file = join(outDir, `${slug}_fig-${env.FIG}${env.SUFFIX || ''}.png`);
		await fig.screenshot({ path: file });
	} else {
		if (env.SCROLL) await page.evaluate((y) => window.scrollTo(0, y), +env.SCROLL);
		await page.waitForTimeout(WAIT);
		file = join(outDir, `${slug}${env.SCROLL ? '_y' + env.SCROLL : ''}${env.SUFFIX || ''}.png`);
		await page.screenshot({ path: file, fullPage: !!env.FULL });
	}
	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);
	console.log(`${file}  overflow-x=${overflow}px  errors=${errors.length}`);
	for (const e of errors) console.log('  ' + e);
	if (errors.length) failed = true;
	await ctx.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
