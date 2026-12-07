// Temporary probe [lookup]: lookup baselines with no braid knowledge (L0 exact word,
// L1 one relation away, L2 one edit away, L3 last-W letters, L4 letter bag, L5 two ends)
// on three datasets, for the DESCENT and STATE labels. Not part of the engine; delete
// after use. Everything is counted, nothing is hand-computed.
//
//   PROBE_SMALL=1  shrinks every dataset (smoke test only)
import { describe, expect, it } from 'vitest';
import { permWord, type Perm } from './config';
import {
	descentsOf,
	GENS,
	leftNormalForm,
	neighbours,
	ONE,
	OMEGA,
	rewriteClass,
	rightDescents,
	run,
	SIMPLES,
	step
} from './descent';

const TAG = '[lookup]';
const SMALL = process.env.PROBE_SMALL === '1';
const SEED = 20261206;
const WS = [2, 4, 6, 8, 10, 12];
const TWOS = [6, 8];
// baseline numbers: L0, L1, L2, L3 (one per W), L4, L5 (one per W)
const NB = 3 + WS.length + 1 + TWOS.length;
const J8 = 3 + WS.indexOf(8); // L3 with W = 8
const BINS: [number, number][] = [
	[1, 6],
	[7, 10],
	[11, 15],
	[16, 20],
	[21, 36]
];

// ── seeded randomness ───────────────────────────────────────────────────────

/** mulberry32 */
function prng(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
function shuffle<T>(a: readonly T[], r: () => number): T[] {
	const b = [...a];
	for (let i = b.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[b[i], b[j]] = [b[j], b[i]];
	}
	return b;
}
/** let the event loop breathe, so vitest's worker can answer its runner between chunks */
const tick = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

const pct = (a: number, b: number): string => (b ? ((100 * a) / b).toFixed(2) : 'n/a');
const points = (a: number, b: number, n: number): string => ((100 * (b - a)) / n).toFixed(2);
const sum = (a: ArrayLike<number>): number => {
	let s = 0;
	for (let i = 0; i < a.length; i++) s += a[i];
	return s;
};

// ── the machine of descent.ts as index tables (24 states, 3 letters) ───────

const SIDX = new Map<string, number>(SIMPLES.map((p, i) => [permWord(p), i]));
const sid = (p: Perm): number => SIDX.get(permWord(p))!;
const ONE_I = sid(ONE);
const OMEGA_I = sid(OMEGA);
/** NEXT[s][c]: the state after reading the letter c + 1 in state s */
const NEXT: number[][] = SIMPLES.map((p) => GENS.map((i) => sid(step(p, i))));
/** the DESCENT label of a state as bits: 1 for σ₁, 2 for σ₂, 4 for σ₃ */
const DBITS: number[] = SIMPLES.map((p) => {
	const ds = descentsOf(p);
	return (ds.includes(1) ? 1 : 0) | (ds.includes(2) ? 2 : 0) | (ds.includes(3) ? 4 : 0);
});
const SNAME: string[] = SIMPLES.map(permWord);
const DNAME: string[] = Array.from({ length: 8 }, (_, d) => `${d & 1}${(d >> 1) & 1}${(d >> 2) & 1}`);
const nameD = (d: number): string => (d < 0 ? 'none' : DNAME[d]);
const nameS = (s: number): string => (s < 0 ? 'none' : SNAME[s]);

/** the states after the empty word and after each letter, as indices */
function states(x: string): number[] {
	const out = [ONE_I];
	for (let j = 0; j < x.length; j++) out.push(NEXT[out[j]][x.charCodeAt(j) - 49]);
	return out;
}

/**
 * t*, the decisive distance of a word: the length of the shortest suffix whose own
 * STATE (read on its own, from the identity) is the word's STATE; 0 for the empty word
 */
function decisive(x: string, target: number): number {
	const k = x.length;
	for (let t = 1; t <= k; t++) {
		let st = ONE_I;
		for (let j = k - t; j < k; j++) st = NEXT[st][x.charCodeAt(j) - 49];
		if (st === target) return t;
	}
	return k; // unreachable: the whole word is its own suffix
}

// ── words one relation / one edit away ──────────────────────────────────────

/** the words one relation away (13↔31, 121↔212, 232↔323), each position */
function spellNeighbours(x: string): string[] {
	const out: string[] = [];
	const k = x.length;
	for (let i = 0; i + 1 < k; i++) {
		const a = x[i];
		const b = x[i + 1];
		if ((a === '1' && b === '3') || (a === '3' && b === '1')) out.push(x.slice(0, i) + b + a + x.slice(i + 2));
	}
	for (let i = 0; i + 2 < k; i++) {
		// σᵢσᵢ₊₁σᵢ = σᵢ₊₁σᵢσᵢ₊₁: the outer letters agree and differ from the middle one by exactly 1
		if (x[i] === x[i + 2] && Math.abs(x.charCodeAt(i) - x.charCodeAt(i + 1)) === 1)
			out.push(x.slice(0, i) + x[i + 1] + x[i] + x[i + 1] + x.slice(i + 3));
	}
	return out;
}
/** the distinct words at edit distance 1 (one substitution, deletion or insertion) */
function editNeighbours(x: string): string[] {
	const out = new Set<string>();
	const k = x.length;
	for (let i = 0; i < k; i++) {
		for (const c of '123') if (c !== x[i]) out.add(x.slice(0, i) + c + x.slice(i + 1));
		out.add(x.slice(0, i) + x.slice(i + 1));
	}
	for (let i = 0; i <= k; i++) for (const c of '123') out.add(x.slice(0, i) + c + x.slice(i));
	return [...out];
}

// ── training examples and their lookup tables ───────────────────────────────

interface Examples {
	/** the distinct words */
	list: string[];
	d: number[];
	s: number[];
	/** multiplicity: in how many (word of the split, prefix) pairs the word occurs */
	w: number[];
}
/** the training (or test) examples: every prefix of every word of the split, with multiplicity */
class PrefixSet implements Examples {
	readonly idx = new Map<string, number>();
	readonly list: string[] = [];
	readonly d: number[] = [];
	readonly s: number[] = [];
	readonly w: number[] = [];
	add(word: string): void {
		let st = ONE_I;
		this.bump('', st);
		for (let j = 1; j <= word.length; j++) {
			st = NEXT[st][word.charCodeAt(j - 1) - 49];
			this.bump(word.slice(0, j), st);
		}
	}
	private bump(key: string, st: number): void {
		const i = this.idx.get(key);
		if (i === undefined) {
			this.idx.set(key, this.list.length);
			this.list.push(key);
			this.d.push(DBITS[st]);
			this.s.push(st);
			this.w.push(1);
		} else this.w[i]++;
	}
}

/** the majority label, or -1 on a tie (also when nothing was counted) */
function major(c: Uint32Array, off: number, n: number): number {
	let best = -1;
	let top = 0;
	let tie = false;
	for (let i = 0; i < n; i++) {
		const v = c[off + i];
		if (v > top) {
			top = v;
			best = i;
			tie = false;
		} else if (v === top && v > 0) tie = true;
	}
	return tie ? -1 : best;
}
/** votes per key: the first 8 slots for DESCENT labels, then 24 for STATE labels */
class Votes {
	private m = new Map<string, Uint32Array>();
	add(key: string, d: number, s: number, w: number): void {
		let c = this.m.get(key);
		if (c === undefined) this.m.set(key, (c = new Uint32Array(32)));
		c[d] += w;
		c[8 + s] += w;
	}
	/** the majority label packed as (DESCENT + 1) | ((STATE + 1) << 4); a 0 field is a tie */
	finish(): Map<string, number> {
		const out = new Map<string, number>();
		for (const [k, c] of this.m) out.set(k, (major(c, 0, 8) + 1) | ((major(c, 8, 24) + 1) << 4));
		this.m = new Map();
		return out;
	}
}

interface Tables {
	exact: Map<string, number>;
	win: Map<string, number>[];
	bag: Map<string, number>;
	two: Map<string, number>[];
}
const windowKey = (x: string, W: number): string => (x.length > W ? x.slice(x.length - W) : x);
const twoKey = (x: string, W: number): string =>
	x.length > W ? `${x.slice(0, W)}|${x.slice(x.length - W)}` : `${x}|${x}`;
const bagKey = (x: string): string => {
	let a = 0;
	let b = 0;
	for (let j = 0; j < x.length; j++) {
		if (x.charCodeAt(j) === 49) a++;
		else if (x.charCodeAt(j) === 50) b++;
	}
	return `${a},${b},${x.length - a - b}`;
};

/** every baseline built from the training examples (weights: multiplicity, or one per word) */
async function buildTables(ex: Examples, weighted: boolean): Promise<Tables> {
	const exact = new Map<string, number>();
	const bag = new Votes();
	const win = WS.map(() => new Votes());
	const two = TWOS.map(() => new Votes());
	for (let i = 0; i < ex.list.length; i++) {
		const x = ex.list[i];
		const wi = weighted ? ex.w[i] : 1;
		exact.set(x, (ex.d[i] + 1) | ((ex.s[i] + 1) << 4));
		bag.add(bagKey(x), ex.d[i], ex.s[i], wi);
		for (let j = 0; j < WS.length; j++) win[j].add(windowKey(x, WS[j]), ex.d[i], ex.s[i], wi);
		for (let j = 0; j < TWOS.length; j++) two[j].add(twoKey(x, TWOS[j]), ex.d[i], ex.s[i], wi);
		if (i % 20000 === 19999) await tick();
	}
	return { exact, win: win.map((v) => v.finish()), bag: bag.finish(), two: two.map((v) => v.finish()) };
}

// ── judging one test word ───────────────────────────────────────────────────

const V = new Uint32Array(32);
/** the majority packed label of a list of packed labels; -1 when the list is empty */
function vote(labs: number[]): number {
	if (!labs.length) return -1;
	V.fill(0);
	for (const lab of labs) {
		V[(lab & 15) - 1]++;
		V[8 + (lab >> 4) - 1]++;
	}
	return (major(V, 0, 8) + 1) | ((major(V, 8, 24) + 1) << 4);
}
const OUT = [0, 0];
/** for each baseline two bits per label: answered, and right (an unseen key and a tie count as wrong) */
function judge(x: string, d: number, s: number, T: Tables, predD: Int8Array, predS: Int8Array): void {
	let mD = 0;
	let mS = 0;
	const put = (b: number, lab: number): void => {
		const dd = lab === -1 ? 0 : lab & 15;
		const ss = lab === -1 ? 0 : lab >> 4;
		if (dd) mD |= 1 << (2 * b);
		if (dd === d + 1) mD |= 1 << (2 * b + 1);
		if (ss) mS |= 1 << (2 * b);
		if (ss === s + 1) mS |= 1 << (2 * b + 1);
		if (b >= 3 && b < 3 + WS.length) {
			predD[b - 3] = dd - 1;
			predS[b - 3] = ss - 1;
		}
	};
	put(0, T.exact.get(x) ?? -1);
	const near: number[] = [];
	for (const v of new Set(spellNeighbours(x))) {
		const lab = T.exact.get(v);
		if (lab !== undefined) near.push(lab);
	}
	put(1, vote(near));
	const edited: number[] = [];
	for (const v of editNeighbours(x)) {
		const lab = T.exact.get(v);
		if (lab !== undefined) edited.push(lab);
	}
	put(2, vote(edited));
	for (let j = 0; j < WS.length; j++) put(3 + j, T.win[j].get(windowKey(x, WS[j])) ?? -1);
	put(3 + WS.length, T.bag.get(bagKey(x)) ?? -1);
	for (let j = 0; j < TWOS.length; j++) put(3 + WS.length + 1 + j, T.two[j].get(twoKey(x, TWOS[j])) ?? -1);
	OUT[0] = mD;
	OUT[1] = mS;
}

interface Evalled extends Examples {
	mD: Int32Array;
	mS: Int32Array;
	/** the predicted DESCENT / STATE label of L3, per W (-1 when none) */
	pd: Int8Array[];
	ps: Int8Array[];
	/** t*: the length of the shortest suffix whose own STATE is the word's STATE (0 for the empty word) */
	tstar: Int8Array;
}
async function evaluate(T: Tables, test: Examples): Promise<Evalled> {
	const n = test.list.length;
	const E: Evalled = {
		list: test.list,
		d: Int8Array.from(test.d),
		s: Int8Array.from(test.s),
		w: Float64Array.from(test.w),
		mD: new Int32Array(n),
		mS: new Int32Array(n),
		pd: WS.map(() => new Int8Array(n)),
		ps: WS.map(() => new Int8Array(n)),
		tstar: new Int8Array(n)
	};
	const predD = new Int8Array(WS.length);
	const predS = new Int8Array(WS.length);
	for (let i = 0; i < n; i++) {
		const x = test.list[i];
		judge(x, E.d[i], E.s[i], T, predD, predS);
		E.mD[i] = OUT[0];
		E.mS[i] = OUT[1];
		for (let j = 0; j < WS.length; j++) {
			E.pd[j][i] = predD[j];
			E.ps[j][i] = predS[j];
		}
		E.tstar[i] = decisive(x, E.s[i]);
		if (i % 5000 === 4999) await tick();
	}
	return E;
}

// ── summaries ───────────────────────────────────────────────────────────────

interface Sum {
	N: number;
	/** for L0, L1, L2: the examples that stage of the chain answers (after the earlier ones failed) */
	ans: Float64Array;
	/** for L0, L1, L2: right among the answered; for the others: right of all */
	cor: Float64Array;
	chainOk: number;
	/** the chain L0 → L2 without the relations step: L0 answers, or L0 fails and L2 answers and is right */
	noL1: number;
	struct: number;
}
const hasCorrect = (m: number): boolean => {
	for (let b = 0; b < NB; b++) if ((m >> (2 * b + 1)) & 1) return true;
	return false;
};
function summarise(E: Evalled, mask: ArrayLike<number>, weightedTest: boolean, pick?: (i: number) => boolean): Sum {
	const S: Sum = { N: 0, ans: new Float64Array(NB), cor: new Float64Array(NB), chainOk: 0, noL1: 0, struct: 0 };
	for (let i = 0; i < mask.length; i++) {
		if (pick && !pick(i)) continue;
		const wi = weightedTest ? E.w[i] : 1;
		const m = mask[i];
		S.N += wi;
		for (let b = 3; b < NB; b++) {
			if ((m >> (2 * b)) & 1) S.ans[b] += wi;
			if ((m >> (2 * b + 1)) & 1) S.cor[b] += wi;
		}
		// the chain L0 → L1 → L2: each answers only after the ones before it failed; it must then be right
		const a0 = m & 1;
		const c0 = (m >> 1) & 1;
		const a1 = (m >> 2) & 1;
		const c1 = (m >> 3) & 1;
		const a2 = (m >> 4) & 1;
		const c2 = (m >> 5) & 1;
		S.ans[0] += a0 * wi;
		S.cor[0] += c0 * wi;
		if (a0) S.chainOk += c0 * wi;
		else {
			S.ans[1] += a1 * wi;
			if (a1) {
				S.cor[1] += c1 * wi;
				S.chainOk += c1 * wi;
			} else {
				S.ans[2] += a2 * wi;
				if (a2) {
					S.cor[2] += c2 * wi;
					S.chainOk += c2 * wi;
				}
			}
		}
		if (a0 ? c0 === 1 : a2 === 1 && c2 === 1) S.noL1 += wi;
		if (!hasCorrect(m)) S.struct += wi;
	}
	return S;
}
function line(name: string, S: Sum): string {
	const rest1 = S.N - S.ans[0];
	const rest2 = rest1 - S.ans[1];
	const l3 = WS.map((W, j) => `W${W} ${pct(S.cor[3 + j], S.N)}`).join(' ');
	const l5 = TWOS.map((W, j) => `W${W} ${pct(S.cor[3 + WS.length + 1 + j], S.N)}`).join(' ');
	return (
		`${TAG} ${name}: n=${S.N} | answered L0 ${pct(S.ans[0], S.N)}% | L1 ${pct(S.ans[1], S.N)}% of all ` +
		`(${pct(S.ans[1], rest1)}% of the rest; right when answered ${pct(S.cor[1], S.ans[1])}%) | ` +
		`L2 ${pct(S.ans[2], S.N)}% of all (${pct(S.ans[2], rest2)}% of the rest; right when answered ${pct(S.cor[2], S.ans[2])}%) | ` +
		`CHAIN ${pct(S.chainOk, S.N)}% | CHAIN without L1 (L0→L2) ${pct(S.noL1, S.N)}% | L3 ${l3} | L4 ${pct(S.cor[3 + WS.length], S.N)} | L5 ${l5} | ` +
		`all-wrong ${pct(S.struct, S.N)}%`
	);
}
/** per length: share of all examples | L0 answered | chain right | L3 W=8 right */
function byLength(E: Evalled, mask: ArrayLike<number>, weightedTest: boolean, lengths: number[]): string {
	const all = summarise(E, mask, weightedTest).N;
	return lengths
		.map((k) => {
			const S = summarise(E, mask, weightedTest, (i) => E.list[i].length === k);
			return `${k}: ${pct(S.N, all)}% L0 ${pct(S.ans[0], S.N)} chain ${pct(S.chainOk, S.N)} W8 ${pct(S.cor[J8], S.N)}`;
		})
		.join(' | ');
}
/** what the examples on which every baseline is wrong look like */
function structLine(name: string, E: Evalled, mask: ArrayLike<number>, weightedTest: boolean, groups: [number, number][]): string {
	const pick = (i: number): boolean => !hasCorrect(mask[i]);
	const S = summarise(E, mask, weightedTest, pick);
	const All = summarise(E, mask, weightedTest);
	let absorbed = 0;
	let d111 = 0;
	let seen8 = 0;
	let tle8 = 0;
	const byLen = groups.map(() => ({ wrong: 0, all: 0 }));
	const h = new Float64Array(BINS.length);
	for (let i = 0; i < mask.length; i++) {
		const wi = weightedTest ? E.w[i] : 1;
		const g = groups.findIndex(([a, b]) => E.list[i].length >= a && E.list[i].length <= b);
		if (g >= 0) {
			byLen[g].all += wi;
			if (pick(i)) byLen[g].wrong += wi;
		}
		if (!pick(i)) continue;
		if (E.s[i] === OMEGA_I) absorbed += wi;
		if (E.d[i] === 7) d111 += wi;
		if (E.pd[J8 - 3][i] >= 0) seen8 += wi;
		if (E.tstar[i] <= 8) tle8 += wi;
		h[binOf(Math.max(1, E.tstar[i]))] += wi;
	}
	const lens = groups.map(([a, b], g) => `${a}-${b}: ${pct(byLen[g].wrong, byLen[g].all)}%`).join(', ');
	return (
		`${TAG} ${name} all-wrong: ${pct(All.struct, All.N)}% (${All.struct} of ${All.N}); share all-wrong by length ${lens}; ` +
		`of the all-wrong examples: Δ-absorbed ${pct(absorbed, S.struct)}%, DESCENT 111 ${pct(d111, S.struct)}%, ` +
		`L3 W=8 key seen but wrong ${pct(seen8, S.struct)}%, t* <= 8 ${pct(tle8, S.struct)}%; ` +
		`t* in ${BINS.map(([a, b]) => `${a}-${b}`).join(', ')}: ${[...h].map((v) => `${pct(v, S.struct)}%`).join(' / ')}`
	);
}
function printStructSample(name: string, E: Evalled, mask: ArrayLike<number>, r: () => number, how: number): void {
	const idx: number[] = [];
	for (let i = 0; i < mask.length; i++) if (!hasCorrect(mask[i])) idx.push(i);
	const taken = new Set<number>();
	let shown = 0;
	for (let tries = 0; tries < 1000 * how && shown < how && idx.length; tries++) {
		const i = idx[Math.floor(r() * idx.length)];
		if (taken.has(i)) continue;
		taken.add(i);
		shown++;
		console.log(
			`${TAG}     ${E.list[i].length ? E.list[i] : '(empty)'} | true DESCENT ${DNAME[E.d[i]]} STATE ${SNAME[E.s[i]]}` +
				` | L3 W=8 said DESCENT ${nameD(E.pd[J8 - 3][i])} STATE ${nameS(E.ps[J8 - 3][i])} | t* ${E.tstar[i]}` +
				` | occurs in training: ${!!(mask[i] & 1)} | in ${E.w[i]} test pairs`
		);
	}
}
/** the per-bit accuracy, for DESCENT, of the best L3 (best by whole-label accuracy) */
function bestWindow(name: string, E: Evalled, weightedTest: boolean): string {
	const cor = new Float64Array(WS.length);
	const bits = WS.map(() => new Float64Array(3));
	const none = new Float64Array(WS.length);
	let n = 0;
	for (let i = 0; i < E.d.length; i++) {
		const wi = weightedTest ? E.w[i] : 1;
		n += wi;
		for (let j = 0; j < WS.length; j++) {
			const p = E.pd[j][i];
			if (p < 0) {
				none[j] += wi;
				continue;
			}
			if (p === E.d[i]) cor[j] += wi;
			for (let b = 0; b < 3; b++) if (((p >> b) & 1) === ((E.d[i] >> b) & 1)) bits[j][b] += wi;
		}
	}
	let best = 0;
	for (let j = 1; j < WS.length; j++) if (cor[j] > cor[best]) best = j;
	const b3 = (j: number): string => [0, 1, 2].map((b) => `${pct(bits[j][b], n)}%`).join('/');
	return `${TAG} ${name} per-bit accuracy of the best L3 (DESCENT): best W=${WS[best]}, whole ${pct(cor[best], n)}%, ` +
		`bits σ₁/σ₂/σ₃ ${b3(best)} (W=8 for comparison: whole ${pct(cor[J8 - 3], n)}%, bits ${b3(J8 - 3)}); ` +
		`keys unseen or tied: ${WS.map((W, j) => `W${W} ${pct(none[j], n)}%`).join(', ')})`;
}
const binOf = (t: number): number => BINS.findIndex(([a, b]) => t >= a && t <= b);
const tstarLine = (h: Float64Array, n: number): string => [...h].map((v) => `${pct(v, n)}%`).join(' / ');
const BINS_NAME = BINS.map(([a, b]) => `${a}-${b}`).join(', ');

// ── datasets ────────────────────────────────────────────────────────────────

/** random words of a fixed length */
function randomWords(count: number, len: number, letter: (r: () => number) => number, r: () => number): string[] {
	return Array.from({ length: count }, () =>
		Array.from({ length: len }, () => String(letter(r))).join('')
	);
}
const uniform = (r: () => number): number => 1 + Math.floor(r() * 3);
/** P(2) = p, the other two letters equally likely */
const rare =
	(p: number) =>
	(r: () => number): number =>
		r() < p ? 2 : r() < 0.5 ? 1 : 3;
const GROUPS: [number, number][] = [
	[0, 10],
	[11, 12],
	[13, 14],
	[15, 16],
	[17, 18],
	[19, 20],
	[21, 24],
	[25, 28],
	[29, 32],
	[33, 36]
];

describe('probe lookup', () => {
	it(
		'[lookup] sanity: the index tables and the neighbour generators against descent.ts',
		() => {
			const t0 = Date.now();
			const r = prng(SEED + 99);
			let checked = 0;
			let bad = 0;
			let pairs = 0;
			let shown = 0;
			const bitsOf = (w: number[]): number => {
				const ds = rightDescents(w);
				return (ds.includes(1) ? 1 : 0) | (ds.includes(2) ? 2 : 0) | (ds.includes(3) ? 4 : 0);
			};
			const check = (x: string): void => {
				const w = x.split('').map(Number);
				const st = states(x);
				const last = st[st.length - 1];
				if (DBITS[last] !== bitsOf(w) || last !== sid(run(w).at(-1)!)) {
					bad++;
					if (shown++ < 5) console.log(`${TAG} sanity MISMATCH labels: ${x}`);
				}
				if (spellNeighbours(x).sort().join(',') !== neighbours(w).map((v) => v.join('')).sort().join(',')) {
					bad++;
					if (shown++ < 10) console.log(`${TAG} sanity MISMATCH neighbours: ${x}`);
				}
				// one relation away is the same braid: both labels must agree
				for (const v of spellNeighbours(x)) {
					const st2 = states(v);
					const last2 = st2[st2.length - 1];
					if (DBITS[last2] !== DBITS[last] || last2 !== last) {
						bad++;
						if (shown++ < 15) console.log(`${TAG} sanity MISMATCH one-relation pair: ${x} ${v}`);
					}
					pairs++;
				}
				checked++;
			};
			let words = [''];
			for (let k = 0; k <= (SMALL ? 5 : 8); k++) {
				for (const x of words) check(x);
				words = words.flatMap((x) => ['1', '2', '3'].map((c) => x + c));
			}
			const short = checked;
			for (const x of randomWords(SMALL ? 200 : 2000, 36, uniform, r)) check(x);
			// whole spelling classes: every spelling of a braid carries both labels. Is t* a property
			// of the braid too? Count the classes whose spellings disagree on it, and show a few.
			let spellings = 0;
			let capped = 0;
			let tbad = 0;
			let tshown = 0;
			const classes = SMALL ? 20 : 100;
			for (const x of randomWords(classes, 10, uniform, r)) {
				const first = states(x);
				const last = first[first.length - 1];
				const { words: cls, complete } = rewriteClass(x.split('').map(Number), 5000);
				if (!complete) capped++;
				const ts = new Map<number, string>();
				for (const v of cls) {
					const st = states(v.join(''));
					const l = st[st.length - 1];
					if (DBITS[l] !== DBITS[last] || l !== last) bad++;
					const t = decisive(v.join(''), last);
					if (t > v.length) tbad++;
					if (!ts.has(t)) ts.set(t, v.join(''));
					spellings++;
				}
				if (ts.size !== 1) {
					tbad++;
					if (tshown++ < 3) console.log(`${TAG} sanity: t* depends on the spelling: ${x} has t* = ${[...ts.keys()].sort((a, b) => a - b).map((t) => `${t} for ${ts.get(t)}`).join(', ')} (all ${cls.length} spellings share DESCENT ${DNAME[DBITS[last]]} and STATE ${SNAME[last]})`);
				}
			}
			// on random words of length 36, for every prefix: no suffix shorter than t* and every
			// suffix at least t* carries the prefix's state; and the suffix counts (t*, violations)
			let prefixes = 0;
			let shorter = 0;
			let longer = 0;
			const tHist = new Map<number, number>();
			for (const x of randomWords(SMALL ? 50 : 300, 36, uniform, r)) {
				const st = states(x);
				for (let k = 1; k <= 36; k++) {
					const t = decisive(x.slice(0, k), st[k]);
					prefixes++;
					tHist.set(t, (tHist.get(t) ?? 0) + 1);
					for (let u = 1; u <= k; u++) {
						let back = ONE_I;
						for (let j = k - u; j < k; j++) back = NEXT[back][x.charCodeAt(j) - 49];
						if (u < t && back === st[k]) shorter++;
						if (u >= t && back !== st[k]) longer++;
					}
				}
			}
			console.log(`${TAG} sanity: on ${prefixes} prefixes of random words of length 36: suffixes shorter than t* that carry the prefix's STATE: ${shorter}; suffixes of length >= t* that do not: ${longer}; t* histogram (t:count): ${[...tHist].sort((a, b) => a[0] - b[0]).map(([t, c]) => `${t}:${c}`).join(' ')}`);
			console.log(`${TAG} sanity: states=${SIMPLES.length} ONE=${SNAME[ONE_I]} OMEGA=${SNAME[OMEGA_I]} permWord(OMEGA)=${permWord(OMEGA)}`);
			if (shorter + longer > 0) bad += shorter + longer;
			console.log(`${TAG} sanity: labels via the tables agree with run()/rightDescents on ${short} words of length <= ${SMALL ? 5 : 8} and ${checked - short} random words of length 36; the one-relation generator agrees with neighbours(); ${pairs} one-relation pairs all share both labels; ${spellings} spellings of ${classes} random words of length 10 (${capped} classes hit the cap) all share both labels; classes whose spellings disagree on t*: ${tbad}; mismatches=${bad} [${Date.now() - t0} ms]`);
			console.log(`${TAG} sanity: the DESCENT labels over the 24 states: ${[...new Set(DBITS)].map((d) => DNAME[d]).sort().join(' ')}; the one state with DESCENT 111 is ${SNAME[DBITS.indexOf(7)]}; the states after one letter: ${[1, 2, 3].map((i) => `${DNAME[DBITS[NEXT[ONE_I][i - 1]]]}/${SNAME[NEXT[ONE_I][i - 1]]}`).join(' ')}`);
			expect(bad).toBe(0);
		},
		240000
	);

	// ── D1 ──
	interface D1 {
		train: Examples;
		test: Examples;
		maxLen: number;
	}
	let d1: D1 | null = null;
	const d1data = (): D1 => {
		if (d1) return d1;
		const t0 = Date.now();
		const maxLen = SMALL ? 7 : 12;
		const r = prng(SEED);
		// every word, level by level; a word of level k is its parent plus one letter
		const base = [0];
		for (let k = 1; k <= maxLen; k++) base.push(base[k - 1] + 3 ** (k - 1));
		const total = base[maxLen] + 3 ** maxLen;
		const all: string[] = new Array(total);
		const st = new Int8Array(total);
		all[0] = '';
		st[0] = ONE_I;
		for (let k = 1; k <= maxLen; k++) {
			for (let j = 0; j < 3 ** k; j++) {
				const p = base[k - 1] + (j / 3 | 0);
				const c = j % 3;
				const i = base[k] + j;
				all[i] = all[p] + String(1 + c);
				st[i] = NEXT[st[p]][c];
			}
		}
		// the split: 30% of all words, of every length, are test words
		const order = shuffle(Array.from({ length: total }, (_, i) => i), r);
		const nTest = Math.round(0.3 * total);
		const isTestW = new Uint8Array(total);
		for (let e = 0; e < nTest; e++) isTestW[order[e]] = 1;
		// examples: a word is a test (training) example when it or an extension of it is a test
		// (training) word; its multiplicity is the number of test (training) words it is a prefix of
		const cntTest = new Uint32Array(total);
		const cntTrain = new Uint32Array(total);
		for (let k = maxLen; k >= 0; k--) {
			for (let j = 0; j < 3 ** k; j++) {
				const i = base[k] + j;
				let a = isTestW[i];
				let b = 1 - isTestW[i];
				if (k < maxLen) {
					for (let c = 0; c < 3; c++) {
						a += cntTest[base[k + 1] + 3 * j + c];
						b += cntTrain[base[k + 1] + 3 * j + c];
					}
				}
				cntTest[i] = a;
				cntTrain[i] = b;
			}
		}
		const train: Examples = { list: [], d: [], s: [], w: [] };
		const test: Examples = { list: [], d: [], s: [], w: [] };
		let both = 0;
		let bothW = 0;
		for (let i = 0; i < total; i++) {
			if (cntTrain[i]) {
				train.list.push(all[i]);
				train.d.push(DBITS[st[i]]);
				train.s.push(st[i]);
				train.w.push(cntTrain[i]);
			}
			if (cntTest[i]) {
				test.list.push(all[i]);
				test.d.push(DBITS[st[i]]);
				test.s.push(st[i]);
				test.w.push(cntTest[i]);
				if (cntTrain[i]) {
					both++;
					bothW += cntTest[i];
				}
			}
		}
		d1 = { train, test, maxLen };
		console.log(`${TAG} D1: maxLen=${maxLen}; words=${total} (1+3+...+3^${maxLen}); test words=${nTest}, training words=${total - nTest}`);
		console.log(`${TAG} D1: distinct training examples=${train.list.length} (${sum(train.w)} with multiplicity); distinct test examples=${test.list.length} (${sum(test.w)} with multiplicity); test examples whose word also occurs in training=${both} = ${pct(both, test.list.length)}% of the distinct test examples and ${pct(bothW, sum(test.w))}% of the test examples with multiplicity [built in ${Date.now() - t0} ms]`);
		return d1;
	};

	const d1pass = async (weightedTrain: boolean): Promise<void> => {
		const t0 = Date.now();
		const D = d1data();
		const votes = weightedTrain ? 'one vote per training example' : 'one vote per training word';
		const head = `[votes: ${votes}]`;
		const T = await buildTables(D.train, weightedTrain);
		const E = await evaluate(T, D.test);
		for (const [mk, label] of [
			['mD', 'DESCENT'],
			['mS', 'STATE']
		] as const) {
			const mask = mk === 'mD' ? E.mD : E.mS;
			console.log(line(`D1 ${head} [test count per example] ${label}`, summarise(E, mask, true)));
			console.log(line(`D1 ${head} [test count per word] ${label}`, summarise(E, mask, false)));
		}
		console.log(bestWindow(`D1 ${head} [test count per example]`, E, true));
		console.log(bestWindow(`D1 ${head} [test count per word]`, E, false));
		const lens = Array.from({ length: D.maxLen + 1 }, (_, k) => k);
		console.log(`${TAG} D1 ${head} [test count per word] by length, DESCENT (share | L0 | chain | W8): ${byLength(E, E.mD, false, lens)}`);
		console.log(`${TAG} D1 ${head} [test count per word] by length, STATE: ${byLength(E, E.mS, false, lens)}`);
		if (weightedTrain) {
			console.log(`${TAG} D1 ${head} [test count per example] by length, DESCENT: ${byLength(E, E.mD, true, lens)}`);
			console.log(`${TAG} D1 ${head} [test count per example] by length, STATE: ${byLength(E, E.mS, true, lens)}`);
		}
		for (const [mk, label] of [
			['mD', 'DESCENT'],
			['mS', 'STATE']
		] as const) {
			const mask = mk === 'mD' ? E.mD : E.mS;
			for (const weightedTest of [true, false]) {
				const all = summarise(E, mask, weightedTest);
				const S = summarise(E, mask, weightedTest, (i) => !(mask[i] & 1));
				const l3 = WS.map((W, j) => `W${W} ${pct(S.cor[3 + j], S.N)}`).join(' ');
				console.log(
					`${TAG} D1 ${head} ${label}, test count per ${weightedTest ? 'example' : 'word'}: NOT answered by L0 = ${pct(S.N, all.N)}% of all (${S.N} of ${all.N}); among those: answered L1 ${pct(S.ans[1], S.N)}%, L2 ${pct(S.ans[2], S.N)}%, CHAIN ${pct(S.chainOk, S.N)}%, CHAIN without L1 ${pct(S.noL1, S.N)}%, L3 ${l3} | L4 ${pct(S.cor[3 + WS.length], S.N)} | all-wrong ${pct(S.struct, S.N)}%`
				);
			}
		}
		const g: [number, number][] = lens.map((k) => [k, k]);
		for (const [mk, label] of [
			['mD', 'DESCENT'],
			['mS', 'STATE']
		] as const) {
			const mask = mk === 'mD' ? E.mD : E.mS;
			console.log(structLine(`D1 ${head} ${label}, test count per example,`, E, mask, true, g));
			console.log(structLine(`D1 ${head} ${label}, test count per word,`, E, mask, false, g));
		}
		console.log(`${TAG} D1 ${head} 10 all-wrong words (DESCENT), picked at random among the distinct test examples:`);
		printStructSample('D1', E, E.mD, prng(SEED + 7), 10);
		console.log(`${TAG} D1 ${head} 10 all-wrong words (STATE), picked at random among the distinct test examples:`);
		printStructSample('D1', E, E.mS, prng(SEED + 8), 10);
		console.log(`${TAG} D1 ${head} done in ${Date.now() - t0} ms`);
	};

	it('[lookup] D1 paper-like: all words of length <= 12, split 70/30 by word; one vote per training example', async () => {
		await d1pass(true);
	}, 240000);

	it('[lookup] D1 again with one vote per training word (the other reading of "majority")', async () => {
		await d1pass(false);
	}, 240000);

	// ── D2 ──
	interface D2 {
		words: string[];
		testA: Uint8Array;
		testB: Uint8Array;
		chain: Record<string, number[]>;
	}
	let d2: D2 | null = null;
	const classKey = (x: string): string => {
		const nf = leftNormalForm(x.split('').map(Number));
		return `${nf.inf}|${nf.factors.map(permWord).join(',')}`;
	};
	const d2data = (): D2 => {
		if (d2) return d2;
		const t0 = Date.now();
		const count = SMALL ? 600 : 20000;
		const r = prng(SEED + 1);
		const words = randomWords(count, 36, uniform, r);
		// (a) by word: 30% of the words
		const order = shuffle(Array.from({ length: count }, (_, i) => i), r);
		const nTest = Math.round(0.3 * count);
		const testA = new Uint8Array(count);
		for (let e = 0; e < nTest; e++) testA[order[e]] = 1;
		// (b) by braid class of the whole word: the classes in a random order, test classes taken
		// until the test side holds 30% of the words
		const groups = new Map<string, number[]>();
		const keys = words.map(classKey);
		keys.forEach((k, i) => {
			let g = groups.get(k);
			if (!g) groups.set(k, (g = []));
			g.push(i);
		});
		const classOrder = shuffle([...groups.keys()], r);
		const testB = new Uint8Array(count);
		let c = 0;
		for (const k of classOrder) {
			if (c < nTest) {
				for (const i of groups.get(k)!) {
					testB[i] = 1;
					c++;
				}
			}
		}
		const sizes = [...groups.values()].map((g) => g.length);
		const trainKeys = new Set<string>();
		keys.forEach((k, i) => {
			if (!testA[i]) trainKeys.add(k);
		});
		let matesA = 0;
		keys.forEach((k, i) => {
			if (testA[i] && trainKeys.has(k)) matesA++;
		});
		const sizeHist = new Map<number, number>();
		for (const n of sizes) sizeHist.set(n, (sizeHist.get(n) ?? 0) + 1);
		d2 = { words, testA, testB, chain: {} };
		console.log(`${TAG} D2: ${count} uniform random words of length 36; braid classes (key inf|factors of leftNormalForm)=${groups.size}; class sizes (size:number of classes): ${[...sizeHist].sort((a, b) => a[0] - b[0]).map(([n, c]) => `${n}:${c}`).join(' ')}; words in a class of size >= 2: ${sizes.filter((n) => n > 1).reduce((a, b) => a + b, 0)}; infimum of the words (inf:count): ${[0, 1, 2, 3, 4, 5, 6].map((p) => `${p}:${keys.filter((k) => k.startsWith(`${p}|`)).length}`).join(' ')}; in split (a), test words whose class also holds a training word: ${matesA} of ${nTest}; split (b) has ${c} test words [built in ${Date.now() - t0} ms]`);
		return d2;
	};
	const runSplit = async (testFlag: Uint8Array, name: string): Promise<void> => {
		const t0 = Date.now();
		const D = d2data();
		const train: PrefixSet = new PrefixSet();
		const test: PrefixSet = new PrefixSet();
		D.words.forEach((x, i) => (testFlag[i] ? test : train).add(x));
		const nTestW = sum(testFlag);
		console.log(`${TAG} ${name}: training words ${D.words.length - nTestW} → ${train.list.length} distinct training examples (${sum(train.w)} with multiplicity); test words ${nTestW} → ${test.list.length} distinct test examples (${sum(test.w)} with multiplicity)`);
		const T = await buildTables(train, true);
		const E = await evaluate(T, test);
		const sD = summarise(E, E.mD, true);
		const sS = summarise(E, E.mS, true);
		const sDw = summarise(E, E.mD, false);
		const sSw = summarise(E, E.mS, false);
		D.chain[name] = [sD.chainOk, sS.chainOk, sDw.chainOk, sSw.chainOk, sD.N, sDw.N, sD.ans[0], sD.noL1, sS.noL1];
		console.log(line(`${name} [test count per example] DESCENT`, sD));
		console.log(line(`${name} [test count per example] STATE`, sS));
		console.log(line(`${name} [test count per word] DESCENT`, sDw));
		console.log(line(`${name} [test count per word] STATE`, sSw));
		console.log(bestWindow(`${name} [test count per example]`, E, true));
		const lens = [0, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 22, 24, 28, 32, 36];
		console.log(`${TAG} ${name} by length, DESCENT (share | L0 | chain | W8): ${byLength(E, E.mD, true, lens)}`);
		console.log(`${TAG} ${name} by length, STATE: ${byLength(E, E.mS, true, lens)}`);
		for (const [mk, label] of [
			['mD', 'DESCENT'],
			['mS', 'STATE']
		] as const) {
			const mask = mk === 'mD' ? E.mD : E.mS;
			console.log(structLine(`${name} ${label}, test count per example,`, E, mask, true, GROUPS));
			console.log(structLine(`${name} ${label}, test count per word,`, E, mask, false, GROUPS));
		}
		console.log(`${TAG} ${name} 10 all-wrong words (DESCENT):`);
		printStructSample(name, E, E.mD, prng(SEED + 13), 10);
		console.log(`${TAG} ${name} [evaluated in ${Date.now() - t0} ms]`);
	};

	it('[lookup] D2(a): split 70/30 by word', async () => {
		await runSplit(d2data().testA, 'D2(a)');
	}, 240000);

	it('[lookup] D2(b): split 70/30 by braid class of the whole word', async () => {
		const D = d2data();
		await runSplit(D.testB, 'D2(b)');
		const a = D.chain['D2(a)'];
		const b = D.chain['D2(b)'];
		console.log(`${TAG} D2 (a) vs (b), CHAIN accuracy: DESCENT per example ${pct(a[0], a[4])}% vs ${pct(b[0], b[4])}% (${points(a[0], b[0], a[4])} points); STATE per example ${pct(a[1], a[4])}% vs ${pct(b[1], b[4])}% (${points(a[1], b[1], a[4])}); DESCENT per word ${pct(a[2], a[5])}% vs ${pct(b[2], b[5])}% (${points(a[2], b[2], a[5])}); STATE per word ${pct(a[3], a[5])}% vs ${pct(b[3], b[5])}% (${points(a[3], b[3], a[5])}); answered by L0: DESCENT per example ${pct(a[6], a[4])}% vs ${pct(b[6], b[4])}%; CHAIN without L1: DESCENT per example ${pct(a[7], a[4])}% vs ${pct(b[7], b[4])}% (${points(a[7], b[7], a[4])}), STATE per example ${pct(a[8], a[4])}% vs ${pct(b[8], b[4])}% (${points(a[8], b[8], a[4])})`);
	}, 240000);

	// ── D3 ──
	const d3tables = async (perExample: boolean): Promise<{ T: Tables; info: string }> => {
		const t0 = Date.now();
		const train = new PrefixSet();
		let words = [''];
		const all = [''];
		for (let k = 1; k <= 10; k++) {
			words = words.flatMap((x) => ['1', '2', '3'].map((c) => x + c));
			all.push(...words);
		}
		for (const x of all) train.add(x);
		const T = await buildTables(train, perExample);
		const info = `training = all words of length <= 10: ${all.length} words → ${train.list.length} distinct training examples (${sum(train.w)} with multiplicity)`;
		console.log(`${TAG} D3 [votes: ${perExample ? 'one vote per training example' : 'one vote per training word'}]: ${info} [built in ${Date.now() - t0} ms]`);
		return { T, info };
	};
	const runD3 = async (name: string, letter: (r: () => number) => number, seed: number, perExample: boolean): Promise<void> => {
		const t0 = Date.now();
		const { T, info } = await d3tables(perExample);
		const head = `[votes: ${perExample ? 'one vote per training example' : 'one vote per training word'}]`;
		const r = prng(seed);
		const count = SMALL ? 600 : 4000;
		const testWords = randomWords(count, 36, letter, r);
		const test = new PrefixSet();
		for (const x of testWords) test.add(x);
		const letters = ['1', '2', '3'].map((c) => testWords.join('').split(c).length - 1);
		console.log(`${TAG} ${name}: ${count} test words of length 36, letters 1/2/3: ${letters.join('/')}; ${test.list.length} distinct test examples (${sum(test.w)} with multiplicity)`);
		const E = await evaluate(T, test);
		console.log(line(`${name} ${head} [test count per example] DESCENT`, summarise(E, E.mD, true)));
		console.log(line(`${name} ${head} [test count per example] STATE`, summarise(E, E.mS, true)));
		console.log(line(`${name} ${head} [lengths 11..36 only] DESCENT`, summarise(E, E.mD, true, (i) => E.list[i].length > 10)));
		console.log(line(`${name} ${head} [lengths 11..36 only] STATE`, summarise(E, E.mS, true, (i) => E.list[i].length > 10)));
		{
			console.log(line(`${name} ${head} [test count per word] DESCENT`, summarise(E, E.mD, false)));
			console.log(line(`${name} ${head} [test count per word] STATE`, summarise(E, E.mS, false)));
		}
		console.log(bestWindow(`${name} ${head} [test count per example]`, E, true));
		{
			console.log(bestWindow(`${name} ${head} [test count per word]`, E, false));
			const lens = [0, 4, 8, 10, 11, 12, 13, 14, 16, 18, 20, 24, 28, 32, 36];
			console.log(`${TAG} ${name} by length, DESCENT (share | L0 | chain | W8): ${byLength(E, E.mD, true, lens)}`);
			console.log(`${TAG} ${name} by length, STATE: ${byLength(E, E.mS, true, lens)}`);
		}
		for (const [mk, label] of [
			['mD', 'DESCENT'],
			['mS', 'STATE']
		] as const) {
			const mask = mk === 'mD' ? E.mD : E.mS;
			console.log(structLine(`${name} ${label}, test count per example,`, E, mask, true, GROUPS));
			console.log(structLine(`${name} ${label}, test count per word,`, E, mask, false, GROUPS));
			// the decisive distance among the L3 W = 8 errors
			const errBit = 1 << (2 * J8 + 1);
			for (const [what, pick] of [
				['all test examples', (_i: number) => true],
				['lengths 11..36 only', (i: number) => E.list[i].length > 10],
				['full-length (36) words only', (i: number) => E.list[i].length === 36]
			] as const) {
				const hW = new Float64Array(BINS.length);
				const hN = new Float64Array(BINS.length);
				const allH = new Float64Array(BINS.length);
				const seen = new Float64Array(BINS.length);
				let nW = 0;
				let nN = 0;
				let aW = 0;
				for (let i = 0; i < mask.length; i++) {
					if (!pick(i)) continue;
					const b = binOf(Math.max(1, E.tstar[i]));
					allH[b] += E.w[i];
					aW += E.w[i];
					if (mask[i] & errBit) continue;
					hW[b] += E.w[i];
					hN[b]++;
					nW += E.w[i];
					nN++;
					if (mask[i] & (1 << (2 * J8))) seen[b] += E.w[i];
				}
				console.log(`${TAG} ${name} ${head} ${label}, L3 W=8 errors among ${what}: ${nW} with multiplicity (${nN} distinct words); t* in ${BINS_NAME}: ${tstarLine(hW, nW)} (distinct counts ${[...hN].join(' / ')}; of each bin, the share whose key was seen but wrong: ${[...seen].map((v, b) => pct(v, hW[b])).join(' / ')})`);
				if (label === 'STATE') console.log(`${TAG} ${name} t* of all ${what} (not only errors), with multiplicity: ${tstarLine(allH, aW)}`);
			}
		}
		// Δ-absorbed: the state is Δ
		let abW = 0;
		let abN = 0;
		let ab36 = 0;
		let n36 = 0;
		let ab11 = 0;
		let n11 = 0;
		for (let i = 0; i < E.list.length; i++) {
			const ab = E.s[i] === OMEGA_I;
			if (ab) {
				abW += E.w[i];
				abN++;
				if (E.list[i].length > 10) ab11 += E.w[i];
			}
			if (E.list[i].length > 10) n11 += E.w[i];
			if (E.list[i].length === 36) {
				n36 += E.w[i];
				if (ab) ab36++;
			}
		}
		console.log(`${TAG} ${name} Δ-absorbed test examples (STATE = permWord(OMEGA) = ${SNAME[OMEGA_I]}): ${pct(abW, sum(test.w))}% with multiplicity (${abN} distinct words); among lengths 11..36: ${pct(ab11, n11)}%; among full-length words: ${pct(ab36, n36)}%`);
		{
			console.log(`${TAG} ${name} 10 all-wrong words (DESCENT):`);
			printStructSample(name, E, E.mD, prng(seed + 1), 10);
		}
		console.log(`${TAG} ${name} ${head} [evaluated in ${Date.now() - t0} ms]`);
	};

	it('[lookup] D3 length extrapolation, uniform letters; one vote per training example', async () => {
		await runD3('D3 uniform', uniform, SEED + 21, true);
	}, 240000);
	it('[lookup] D3 length extrapolation, uniform letters; one vote per training word', async () => {
		await runD3('D3 uniform', uniform, SEED + 21, false);
	}, 240000);
	it('[lookup] D3 length extrapolation, rare 2 (P(2) = 0.2); one vote per training example', async () => {
		await runD3('D3 rare2', rare(0.2), SEED + 22, true);
	}, 240000);
	it('[lookup] D3 length extrapolation, rare 2 (P(2) = 0.2); one vote per training word', async () => {
		await runD3('D3 rare2', rare(0.2), SEED + 22, false);
	}, 240000);
	it('[lookup] D3 length extrapolation, rarer 2 (P(2) = 0.1); one vote per training example', async () => {
		await runD3('D3 rarer2', rare(0.1), SEED + 23, true);
	}, 240000);
	it('[lookup] D3 length extrapolation, rarer 2 (P(2) = 0.1); one vote per training word', async () => {
		await runD3('D3 rarer2', rare(0.1), SEED + 23, false);
	}, 240000);
});
