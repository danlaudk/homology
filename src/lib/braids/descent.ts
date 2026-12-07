// Which generators can be moved to the end of a positive braid of B₄? That
// set is the right descent set. It is read off the largest simple braid that
// is a suffix of the braid read so far, and that suffix is carried by a
// machine with one state per simple braid, so 24 states, reading a word from
// the left. Simple braids are carried as permutations of the four strands.
// Nothing here knows about the DOM.

import { allPermutations, compose, identity, inverse, permWord, transposition, type Perm, type Pt } from './config';

/** strands; the generators are σ₁, σ₂, σ₃ */
export const N = 4;
/** a positive word: each letter is the index of a generator */
export type PosWord = readonly number[];
/** the generators, by index */
export const GENS = [1, 2, 3];
/** the braid Δ of (G2), in the paper's own spelling (σ₃σ₂σ₁)(σ₃σ₂)(σ₃) */
export const DELTA_WORD: PosWord = [3, 2, 1, 3, 2, 3];
/** letters in Δ: the longest a simple braid can be */
export const TOP = (N * (N - 1)) / 2;
/** the permutation of Δ: strand i finishes in position n + 1 − i */
export const OMEGA: Perm = [...identity(N)].reverse();
/** the identity permutation: the empty word */
export const ONE: Perm = identity(N);
/** the permutation of the generator σᵢ */
export const generator = (i: number): Perm => transposition(N, i, i + 1);

const same = (a: Perm, b: Perm): boolean => permWord(a) === permWord(b);
const isOmega = (p: Perm): boolean => same(p, OMEGA);

/** the permutation of a positive word, the image of the braid in Σ₄ */
export function permOf(word: PosWord): Perm {
	let p: Perm = ONE;
	for (const i of word) p = compose(p, generator(i));
	return p;
}

const INVERSIONS = new Map<string, number>();
export function inversions(p: Perm): number {
	const k = permWord(p);
	let n = INVERSIONS.get(k);
	if (n === undefined) {
		n = 0;
		for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (p[i] > p[j]) n++;
		INVERSIONS.set(k, n);
	}
	return n;
}

/** the places where the one-line notation falls: the i with π(i) > π(i + 1) */
export function descents(p: Perm): number[] {
	return GENS.filter((i) => p[i - 1] > p[i]);
}

/** the 24 simple braids, shortest first */
export const SIMPLES: Perm[] = allPermutations(N).sort((a, b) => inversions(a) - inversions(b) || permWord(a).localeCompare(permWord(b)));
/** how many simple braids have each number of letters: 1, 3, 5, 6, 5, 3, 1 */
export const SIMPLE_COUNTS = Array.from({ length: TOP + 1 }, (_, k) => SIMPLES.filter((p) => inversions(p) === k).length);

/** a positive word names a simple braid exactly when its letters are as many as the inversions of its permutation */
export const isSimpleWord = (w: PosWord): boolean => w.length === inversions(permOf(w));

// ── one spelling per simple braid ─────────────────────────────────────────

/** for each simple braid, the alphabetically first of its shortest words */
const CANON = new Map<string, PosWord>();
{
	const walk = (w: number[]): void => {
		const p = permOf(w);
		if (inversions(p) === w.length && !CANON.has(permWord(p))) CANON.set(permWord(p), [...w]);
		if (w.length === TOP) return;
		for (const i of GENS) walk([...w, i]);
	};
	walk([]);
}

/** the alphabetically first shortest word for a simple braid, given its permutation */
export function canonicalWord(p: Perm): PosWord {
	const w = CANON.get(permWord(p));
	if (!w) throw new Error(`not a permutation of 1..${N}: ${permWord(p)}`);
	return w;
}

/** a word in TeX: σ₁σ₂ */
export const wordTeX = (w: PosWord): string => w.map((i) => `\\sigma_{${i}}`).join('');

// ── dividing, as permutations ─────────────────────────────────────────────

/** the 24 × 24 tables of simple braids are small: work each entry out once */
function table<T>(entry: (a: Perm, b: Perm) => T): (a: Perm, b: Perm) => T {
	const seen = new Map<string, T>();
	return (a, b) => {
		const k = `${permWord(a)}|${permWord(b)}`;
		if (!seen.has(k)) seen.set(k, entry(a, b));
		return seen.get(k)!;
	};
}

/** does the simple braid d divide the simple braid x on the left? (x = d·y with y positive) */
export const dividesL = table((d, x) => inversions(d) + inversions(compose(inverse(d), x)) === inversions(x));
/** … on the right? (x = y·d) */
export const dividesR = table((d, x) => inversions(d) + inversions(compose(x, inverse(d))) === inversions(x));

/** the longest simple braid dividing both x and y on the left */
export const gcdL = table((x, y) => {
	let best: Perm = ONE;
	for (const d of SIMPLES) if (inversions(d) > inversions(best) && dividesL(d, x) && dividesL(d, y)) best = d;
	return best;
});

/** the complement a⋆ of (G6): a·a⋆ = Δ */
const COMPLEMENTS = new Map<string, Perm>();
export const complement = (a: Perm): Perm => {
	const k = permWord(a);
	let c = COMPLEMENTS.get(k);
	if (!c) COMPLEMENTS.set(k, (c = compose(inverse(a), OMEGA)));
	return c;
};
/** the symmetry τ of (G2), conjugating by Δ: it sends σᵢ to σ_{n−i} */
export const flip = (p: Perm): Perm => compose(OMEGA, compose(p, OMEGA));

/** for a simple braid x and a generator σᵢ dividing it on the right: a spelling of x that ends with σᵢ */
export function spelledEndingWith(x: Perm, i: number): PosWord | null {
	const t = generator(i);
	if (!dividesR(t, x)) return null;
	return [...canonicalWord(compose(x, inverse(t))), i];
}

// ── the left greedy normal form of (G6) ───────────────────────────────────

/** Δ^inf · factors, each factor a simple braid other than 1 and Δ */
export interface Normal {
	inf: number;
	factors: Perm[];
}

/** are two neighbouring factors in left greedy order: is no prefix of the second at home at the end of the first? */
export const isLeftGreedyPair = (a: Perm, b: Perm): boolean => inversions(gcdL(complement(a), b)) === 0;

/** the normal form of a·b for two proper simple braids with b ≠ 1: a simple braid, or Δ·(simple), or a greedy pair */
export const pair = table((a: Perm, b: Perm): Normal => {
	// the longest prefix of b that fits at the end of a
	const d = gcdL(complement(a), b);
	if (same(d, b)) {
		const c = compose(a, b);
		return isOmega(c) ? { inf: 1, factors: [] } : { inf: 0, factors: [c] };
	}
	const rest = compose(inverse(d), b);
	if (isOmega(compose(a, d))) return { inf: 1, factors: [rest] };
	return { inf: 0, factors: [compose(a, d), rest] };
});

/** repair the pairs from position k leftwards until each is in left greedy order */
function settle(x: Normal, k: number): Normal {
	const f = [...x.factors];
	let inf = x.inf;
	while (k >= 1 && !isLeftGreedyPair(f[k - 1], f[k])) {
		const r = pair(f[k - 1], f[k]);
		f.splice(k - 1, 2, ...r.factors);
		if (r.inf === 1) {
			// a Δ was made: it goes to the front, flipping the factors it passes
			for (let j = 0; j < k - 1; j++) f[j] = flip(f[j]);
			inf += 1;
		}
		k -= 1;
	}
	return { inf, factors: f };
}

/** the normal form of x·σᵢ, from the normal form of x */
function append(x: Normal, i: number): Normal {
	if (!x.factors.length) return { inf: x.inf, factors: [generator(i)] };
	const f = x.factors.slice(0, -1);
	const r = pair(x.factors.at(-1)!, generator(i));
	if (r.inf === 0) return settle({ inf: x.inf, factors: [...f, ...r.factors] }, f.length);
	const flipped = f.map(flip);
	if (!r.factors.length) return { inf: x.inf + 1, factors: flipped };
	return settle({ inf: x.inf + 1, factors: [...flipped, ...r.factors] }, flipped.length);
}

export function leftNormalForm(word: PosWord): Normal {
	let x: Normal = { inf: 0, factors: [] };
	for (const i of word) x = append(x, i);
	return x;
}

/** the normal form in TeX: Δ²·σ₁σ₂ | σ₃ | σ₁σ₃ */
export function normalTeX(x: Normal): string {
	const head = x.inf === 0 ? '' : x.inf === 1 ? '\\Delta' : `\\Delta^{${x.inf}}`;
	const body = x.factors.map((f) => wordTeX(canonicalWord(f))).join('\\,|\\,');
	if (!head) return body || '1';
	return x.factors.length ? `${head}\\cdot ${body}` : head;
}

// ── the machine ───────────────────────────────────────────────────────────

/**
 * One reading step. The state is the largest simple braid that is a suffix
 * of what has been read. Reading σᵢ keeps the longest part e of the state
 * for which e·σᵢ is still simple and takes e·σᵢ as the new state; when that
 * is Δ itself the state is Δ for good.
 */
const STEPS = new Map<string, Perm>();
export function step(state: Perm, i: number): Perm {
	const k = `${permWord(state)}:${i}`;
	const known = STEPS.get(k);
	if (known) return known;
	// Δ is a suffix of everything it is multiplied by on the right
	if (isOmega(state)) {
		STEPS.set(k, state);
		return state;
	}
	const t = generator(i);
	let best: Perm = t;
	for (const e of SIMPLES) {
		if (inversions(e) < inversions(best) || !dividesR(e, state)) continue;
		const grown = compose(e, t);
		if (inversions(grown) === inversions(e) + 1 && inversions(grown) > inversions(best)) best = grown;
	}
	STEPS.set(k, best);
	return best;
}

/** the states after the empty word and after each letter */
export function run(word: PosWord): Perm[] {
	const states: Perm[] = [ONE];
	for (const i of word) states.push(step(states.at(-1)!, i));
	return states;
}

/** the right descent set read off a state: every generator for Δ, the descents of the permutation otherwise */
export function descentsOf(state: Perm): number[] {
	return isOmega(state) ? [...GENS] : descents(state);
}

/** the right descent set of a positive word: the generators that can be spelled last */
export const rightDescents = (word: PosWord): number[] => descentsOf(run(word).at(-1)!);

/**
 * The classes of a smallest machine with the same output: two states are put
 * together when they answer alike and, after any one letter, land in the same
 * class. There are 24, so no state of the machine above can be spared.
 */
export function minimalClasses(): Perm[][] {
	const byOutput = new Map<string, Perm[]>();
	for (const s of SIMPLES) {
		const k = descentsOf(s).join('');
		byOutput.set(k, [...(byOutput.get(k) ?? []), s]);
	}
	let classes: Perm[][] = [...byOutput.values()];
	const cls = new Map<string, number>();
	for (let changed = true; changed; ) {
		changed = false;
		classes.forEach((cl, k) => cl.forEach((s) => cls.set(permWord(s), k)));
		const next: Perm[][] = [];
		for (const cl of classes) {
			const groups = new Map<string, Perm[]>();
			for (const s of cl) {
				const k = GENS.map((i) => cls.get(permWord(step(s, i)))).join(',');
				if (!groups.has(k)) groups.set(k, []);
				groups.get(k)!.push(s);
			}
			if (groups.size > 1) changed = true;
			next.push(...groups.values());
		}
		classes = next;
	}
	return classes.sort((a, b) => inversions(a[0]) - inversions(b[0]) || permWord(a[0]).localeCompare(permWord(b[0])));
}

/** a shortest word on which two states answer differently, if three letters are enough to find one */
export function tellingWord(a: Perm, b: Perm): PosWord | null {
	let words: PosWord[] = [[]];
	for (let k = 0; k <= 3; k++) {
		for (const w of words) {
			const da = descentsOf(w.reduce((s, i) => step(s, i), a));
			const db = descentsOf(w.reduce((s, i) => step(s, i), b));
			if (da.join('') !== db.join('')) return w;
		}
		words = words.flatMap((w) => GENS.map((i) => [...w, i]));
	}
	return null;
}

// ── rewriting by the relations ────────────────────────────────────────────

/** the words one relation away from w: σᵢσⱼ = σⱼσᵢ for |i − j| ≥ 2, and σᵢσᵢ₊₁σᵢ = σᵢ₊₁σᵢσᵢ₊₁ */
export function neighbours(w: PosWord): PosWord[] {
	const out: PosWord[] = [];
	for (let k = 0; k + 1 < w.length; k++) {
		if (Math.abs(w[k] - w[k + 1]) >= 2) out.push([...w.slice(0, k), w[k + 1], w[k], ...w.slice(k + 2)]);
	}
	for (let k = 0; k + 2 < w.length; k++) {
		const [a, b] = [w[k], w[k + 1]];
		if (w[k + 2] === a && Math.abs(a - b) === 1) out.push([...w.slice(0, k), b, a, b, ...w.slice(k + 3)]);
	}
	return out;
}

/** every word the relations lead to, in the order found; complete says the cap stopped the search */
export function rewriteClass(w: PosWord, cap = 20000): { words: PosWord[]; complete: boolean } {
	const seen = new Set<string>([w.join('')]);
	const words: PosWord[] = [[...w]];
	for (let k = 0; k < words.length; k++) {
		for (const v of neighbours(words[k])) {
			const key = v.join('');
			if (seen.has(key)) continue;
			seen.add(key);
			words.push(v);
			if (words.length >= cap) return { words, complete: false };
		}
	}
	return { words, complete: true };
}

/** what the spellings of a word say about its descent set: how many end in each generator, and one of them */
export function endings(words: PosWord[]): { count: number; example: PosWord | null }[] {
	return GENS.map((i) => {
		const hit = words.find((w) => w.length > 0 && w.at(-1) === i);
		return { count: words.filter((w) => w.length > 0 && w.at(-1) === i).length, example: hit ?? null };
	});
}

// ── a planar picture of the 24 simple braids ──────────────────────────────

export interface Layout {
	/** position of each simple braid, by permutation, inside the unit circle */
	pos: Record<string, Pt>;
	/** where to write each permutation, chosen for room: the centre of the label */
	label: Record<string, Pt>;
	/** the pairs of simple braids that differ by one crossing */
	edges: [Perm, Perm][];
}

/** the distance from a point to a segment */
function toSegment(p: Pt, a: Pt, b: Pt): number {
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
	return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}

/** the least clearance of a label centre: from the other vertices, from the edges, and from the labels already placed */
function clearance(c: Pt, own: string, pos: Record<string, Pt>, edges: [string, string][], placed: Pt[]): number {
	let best = Infinity;
	for (const k in pos) if (k !== own) best = Math.min(best, Math.hypot(c[0] - pos[k][0], c[1] - pos[k][1]));
	for (const [a, b] of edges) best = Math.min(best, toSegment(c, pos[a], pos[b]));
	for (const q of placed) best = Math.min(best, Math.hypot(c[0] - q[0], c[1] - q[1]) - 30);
	return best;
}

/**
 * A label for every vertex, in the widest of the gaps between its edges: of
 * sixteen directions at a fixed distance, the one whose point lies furthest
 * from every other vertex, every edge and every label placed before it. The
 * outer ring is labelled first, where the answer is simply outwards.
 */
function placeLabels(pos: Record<string, Pt>, keys: string[], edges: [string, string][]): Record<string, Pt> {
	const label: Record<string, Pt> = {};
	const placed: Pt[] = [];
	const far = (k: string): number => Math.hypot(pos[k][0], pos[k][1]);
	for (const k of [...keys].sort((a, b) => far(b) - far(a))) {
		let best: Pt = pos[k];
		let score = -Infinity;
		for (let d = 0; d < 32; d++) {
			const ang = (2 * Math.PI * d) / 32;
			const c: Pt = [pos[k][0] + 19 * Math.cos(ang), pos[k][1] + 19 * Math.sin(ang)];
			const s = clearance(c, k, pos, edges, placed);
			if (s > score) {
				score = s;
				best = c;
			}
		}
		label[k] = best;
		placed.push(best);
	}
	return label;
}

/**
 * The edges of the permutohedron: two simple braids are joined when their
 * permutations differ by exchanging the strands i and i + 1, that is when one
 * is σᵢ times the other and both are simple.
 */
export function coveringPairs(): [Perm, Perm][] {
	const out: [Perm, Perm][] = [];
	for (const p of SIMPLES) {
		for (const i of GENS) {
			const q = compose(generator(i), p);
			if (permWord(p) < permWord(q)) out.push([p, q]);
		}
	}
	return out;
}

/**
 * A drawing of the 24 simple braids as a planar graph. Take the
 * permutohedron of order 4, the polytope whose vertices are the 24
 * permutations, and look at it from close to the face where strand 1 stays
 * in front. That face becomes the boundary; the opposite face, where
 * strand 4 stays in front, is the small hexagon in the centre; and the other
 * twelve simple braids fall in two rings between them. A perspective view of
 * a convex polytope has no crossing edges.
 */
/** the drawing is 560 units wide: the outer ring has radius 233 */
const SCALE = 165;

export function permutohedron(): Layout {
	const edges = coveringPairs();
	// the axis runs from the centre towards the face π(1) = 1
	const axis = [1 - N, 1, 1, 1];
	const e1 = [0, 1, -1, 0];
	const e2 = [0, 1, 1, -2];
	const len = (v: number[]) => Math.hypot(...v);
	const dot = (a: number[], b: number[]) => a.reduce((sum, x, k) => sum + x * b[k], 0);
	const unit = (v: number[]) => v.map((x) => x / len(v));
	const u = unit(axis);
	const f1 = unit(e1);
	const f2 = unit(e2);
	const mid = (N + 1) / 2;
	const at = (p: Perm): { q: Pt; t: number } => {
		const v = p.map((x) => x - mid);
		const t = dot(v, u);
		return { q: [dot(v, f1), dot(v, f2)], t };
	};
	const far = Math.max(...SIMPLES.map((p) => -at(p).t));
	const eye = 1.7 * far; // the four rings then stand at about a quarter, a half, four fifths and the full radius
	const pos: Record<string, Pt> = {};
	for (const p of SIMPLES) {
		const { q, t } = at(p);
		const k = (far - eye) / (t - eye);
		pos[permWord(p)] = [SCALE * q[0] * k, SCALE * q[1] * k];
	}
	const keys = SIMPLES.map(permWord);
	const label = placeLabels(pos, keys, edges.map(([a, b]) => [permWord(a), permWord(b)] as [string, string]));
	return { pos, label, edges };
}
