// Garside's machine in the one braid group small enough to compute exactly:
// B₃ = <a, b | aba = bab>. A braid is carried in left greedy normal form,
// Δ^p · s₁ … s_k, with each sᵢ one of the four divisors of Δ other than 1 and
// Δ. The form is computed by pushing crossings leftwards until no pair of
// neighbouring factors can take any more, which makes it canonical. The tests
// check every claim against a second, independent model (matrices in PSL(2,ℤ)
// with the exponent sum). Nothing here knows about the DOM.

import { invert, type Letter, type Word } from './words';

/** a braid in left greedy normal form */
export interface Nf {
	/** inf(x): the number of Δ's in front */
	p: number;
	/** the canonical factors, by their index among the divisors of Δ: 1 = a, 2 = b, 3 = ab, 4 = ba */
	s: number[];
}

/** the divisors of Δ: 1, a, b, ab, ba, Δ, each by a word */
export const DIVISOR_WORDS: readonly Word[] = [[], [0], [1], [0, 1], [1, 0], [0, 1, 0]];
export const DIVISOR_TEX = ['1', 'a', 'b', 'a\\,b', 'b\\,a', '\\Delta'];
const DELTA_INDEX = 5;

// ── the independent model, used by the tables below and by the tests ────────
// a ↦ [[1,1],[0,1]], b ↦ [[1,0],[-1,1]]: both sides of aba = bab give the
// same matrix up to sign. An element is that matrix (first non-zero entry
// positive) with its exponent sum. This is B₃ exactly: the kernel of the map
// to PSL(2,ℤ) is the centre <Δ²>, whose elements have exponent sum 6k.
type Mat = [number, number, number, number];
const A: Mat = [1, 1, 0, 1];
const B: Mat = [1, 0, -1, 1];
function mmul(x: Mat, y: Mat): Mat {
	return [x[0] * y[0] + x[1] * y[2], x[0] * y[1] + x[1] * y[3], x[2] * y[0] + x[3] * y[2], x[2] * y[1] + x[3] * y[3]];
}
function normalise(m: Mat): Mat {
	const f = m.find((v) => v !== 0)!;
	return f < 0 ? [-m[0], -m[1], -m[2], -m[3]] : m;
}
/** the model's name for a braid, for the tests */
export function model(word: Word): string {
	let m: Mat = [1, 0, 0, 1];
	let e = 0;
	for (const l of word) {
		const up = l >= 0;
		const g = up ? l : -l - 1;
		const M: Mat = g === 0 ? A : B;
		m = normalise(mmul(m, up ? M : normalise([M[3], -M[1], -M[2], M[0]])));
		e += up ? 1 : -1;
	}
	return `${m.join(',')}|${e}`;
}
const modelOfDivisor = DIVISOR_WORDS.map(model);
const indexOf = (el: string): number => modelOfDivisor.indexOf(el);

/** s⁻¹ t, when it is a divisor of Δ; −1 otherwise */
const LEFT_QUOTIENT: number[][] = DIVISOR_WORDS.map((s) =>
	DIVISOR_WORDS.map((t) => indexOf(model([...invert(s), ...t])))
);
/** s t, when it is a divisor of Δ; −1 otherwise */
const PRODUCT: number[][] = DIVISOR_WORDS.map((s) => DIVISOR_WORDS.map((t) => indexOf(model([...s, ...t]))));
/** the divisor c with s c = Δ */
const COMPLEMENT = DIVISOR_WORDS.map((s) => DIVISOR_WORDS.findIndex((c) => model([...s, ...c]) === modelOfDivisor[DELTA_INDEX]));
/** conjugation by Δ: it exchanges a and b, ab and ba */
const TAU = DIVISOR_WORDS.map((s) => indexOf(model([...invert([0, 1, 0]), ...s, 0, 1, 0])));

export const ONE: Nf = { p: 0, s: [] };
/** the Garside braid Δ = aba = bab: a half-twist of all three strands */
export const DELTA: Nf = { p: 1, s: [] };
export const key = (x: Nf): string => `${x.p}:${x.s.join(',')}`;
export const inf = (x: Nf): number => x.p;
/** sup(x) = inf(x) + the number of canonical factors */
export const sup = (x: Nf): number => x.p + x.s.length;
/** the exponent sum: the image in ℤ */
export const exponentSum = (x: Nf): number => x.p * 3 + x.s.reduce((t, i) => t + DIVISOR_WORDS[i].length, 0);
/** is the braid a product of a's and b's, with no inverses? */
export const isPositive = (x: Nf): boolean => x.p >= 0;

/**
 * Left-weight a pair of proper factors: as much of the right one as may move
 * into the left one, while the left one stays a divisor of Δ. A pair that
 * multiplies to Δ leaves as one power of Δ.
 */
function pair(a0: number, b0: number): { dp: number; s: number[] } | null {
	let a = a0;
	let b = b0;
	let dp = 0;
	let changed = false;
	for (let guard = 0; guard < 64; guard++) {
		let moved = false;
		// the longest divisor of the right factor first, so each move does as much as it can
		for (const s of [3, 4, 1, 2]) {
			const rest = LEFT_QUOTIENT[s][b];
			const grown = PRODUCT[a][s];
			if (rest < 0 || grown < 0) continue;
			if (grown === DELTA_INDEX) return { dp: dp + 1, s: rest === 0 ? [] : [rest] };
			a = grown;
			b = rest;
			changed = true;
			moved = true;
			if (b === 0) return { dp, s: [a] };
			break;
		}
		if (!moved) return changed ? { dp, s: [a, b] } : null;
	}
	throw new Error('left-weighting did not finish');
}

/** the normal form of a product */
export function times(x: Nf, y: Nf): Nf {
	// Δ^p X · Δ^q Y = Δ^{p+q} τ^q(X) Y: an odd power of Δ in y flips the factors of x
	const f = y.p % 2 ? [...x.s.map((i) => TAU[i]), ...y.s] : [...x.s, ...y.s];
	let p = x.p + y.p;
	let i = 0;
	while (i < f.length - 1) {
		const r = pair(f[i], f[i + 1]);
		if (r === null) {
			i++;
			continue;
		}
		if (r.dp) {
			// a Δ has appeared mid-word: on its way to the front it flips every factor to its left
			for (let k = 0; k < i; k++) f[k] = TAU[f[k]];
			p += r.dp;
		}
		f.splice(i, 2, ...r.s);
		// the factor before may have a move again
		i = Math.max(0, i - 1);
	}
	return { p, s: f };
}

/** σ⁻¹ = Δ⁻¹ τ(∂σ), where σ · ∂σ = Δ */
function ofLetter(l: Letter): Nf {
	const g = l >= 0 ? l : -l - 1;
	if (l >= 0) return { p: 0, s: [g + 1] };
	return { p: -1, s: [TAU[COMPLEMENT[g + 1]]] };
}

/** the word as a braid in normal form */
export function braid(word: Word): Nf {
	let x = ONE;
	for (const l of word) x = times(x, ofLetter(l));
	return x;
}
/** the normal form as a word: Δ's spelled out */
export function letters(x: Nf): Word {
	const out: Letter[] = [];
	for (let i = 0; i < Math.abs(x.p); i++) out.push(...(x.p > 0 ? ([0, 1, 0] as Word) : ([-1, -2, -1] as Word)));
	for (const i of x.s) out.push(...DIVISOR_WORDS[i]);
	return out;
}

/** x⁻¹: each factor s becomes Δ⁻¹ τ(∂s), read from the right */
export function inv(x: Nf): Nf {
	let y = ONE;
	for (let k = x.s.length - 1; k >= 0; k--) y = times(y, { p: -1, s: [TAU[COMPLEMENT[x.s[k]]]] });
	return times(y, { p: -x.p, s: [] });
}
/** the word in TeX: σ… here a, b and their inverses */
export function normalTeX(x: Nf): string {
	const parts: string[] = [];
	if (x.p === 1) parts.push('\\Delta');
	else if (x.p === -1) parts.push('\\Delta^{-1}');
	else if (x.p !== 0) parts.push(`\\Delta^{${x.p}}`);
	x.s.forEach((i, k) => {
		if (k) parts.push('\\,\\,');
		parts.push(DIVISOR_TEX[i]);
	});
	return parts.length ? parts.join('') : 'e';
}

// ── cycling, and the summit ────────────────────────────────────────────────
/** conjugation by a word: α⁻¹ x α */
export function conjugate(x: Nf, alpha: Word): Nf {
	const a = braid(alpha);
	return times(times(inv(a), x), a);
}
/**
 * Cycling: Δ^p l1 l2 … lk ↦ Δ^p l2 … lk τ^{-p}(l1). A conjugate of x that
 * moves the first factor to the back.
 */
export function cycling(x: Nf): Nf {
	if (!x.s.length) return x;
	const first = x.s[0];
	const moved = x.p % 2 ? TAU[first] : first;
	return times({ p: x.p, s: x.s.slice(1) }, { p: 0, s: [moved] });
}
/** Decycling: lk · x · lk⁻¹ */
export function decycling(x: Nf): Nf {
	if (!x.s.length) return x;
	const lk: Nf = { p: 0, s: [x.s[x.s.length - 1]] };
	return times(times(lk, x), inv(lk));
}
/**
 * A braid at the summit of its class: cycling until the infimum stops rising,
 * decycling until the supremum stops falling. Three quiet steps suffice in B₃
 * (the paper's (G8): fewer than n(n−1)/2 = 3 when more is possible).
 */
export function toSummit(x: Nf): Nf {
	let y = x;
	for (let quiet = 0, steps = 0; quiet < 3 && steps < 400; steps++) {
		const z = cycling(y);
		quiet = inf(z) > inf(y) ? 0 : quiet + 1;
		y = z;
	}
	for (let quiet = 0, steps = 0; quiet < 3 && steps < 400; steps++) {
		const z = decycling(y);
		quiet = sup(z) < sup(y) ? 0 : quiet + 1;
		y = z;
	}
	return y;
}

// ── conjugates reached by short words ──────────────────────────────────────
export interface Found {
	x: Nf;
	/** a shortest word α with x = α⁻¹ ω α */
	alpha: Word;
}
const LETTERS: Letter[] = [0, 1, -1, -2];

/**
 * Every braid that a word of at most `reach` letters names, each with a
 * shortest spelling. There are 2·3^reach + 1 of them.
 */
/** one braid that a short word names: the word and its normal form */
export interface Short {
	word: Word;
	x: Nf;
}
const BALLS = new Map<number, Map<string, Short>>();

/** every braid that a word of at most `reach` letters names, each with a shortest spelling */
export function ball(reach: number): Map<string, Short> {
	const cached = BALLS.get(reach);
	if (cached) return cached;
	const out = new Map<string, Short>([[key(ONE), { word: [], x: ONE }]]);
	let layer: Word[] = [[]];
	for (let d = 1; d <= reach; d++) {
		const next: Word[] = [];
		for (const w of layer)
			for (const l of LETTERS) {
				const word = [...w, l];
				const x = braid(word);
				const k = key(x);
				if (out.has(k)) continue;
				out.set(k, { word, x });
				next.push(word);
			}
		layer = next;
	}
	BALLS.set(reach, out);
	return out;
}

/**
 * The conjugates α⁻¹ ω α for α a word of at most `reach` letters. This is a
 * bounded search: it can miss the top of a class that only long conjugators
 * reach, so the infimum it sees is a lower bound for Inf.
 */
export function conjugates(omega: Nf, reach: number): Found[] {
	const seen = new Set<string>();
	const out: Found[] = [];
	for (const { word, x: a } of ball(reach).values()) {
		const x = times(times(inv(a), omega), a);
		const k = key(x);
		if (seen.has(k)) continue;
		seen.add(k);
		out.push({ x, alpha: word });
	}
	return out;
}
/** among the conjugates found, those with the largest infimum: the summit, as far as it was reached */
export function summitOf(found: Found[]): Found[] {
	const top = Math.max(...found.map((o) => inf(o.x)));
	return found.filter((o) => inf(o.x) === top);
}
/** among those, the ones with the smallest supremum */
export function superSummitOf(found: Found[]): Found[] {
	const s = summitOf(found);
	const low = Math.min(...s.map((o) => sup(o.x)));
	return s.filter((o) => sup(o.x) === low);
}

/**
 * The ultra summit set, computed exactly: from a braid on a closed circuit of
 * cycling, close up under conjugation by the divisors of Δ, keeping braids
 * that realise the extreme infimum and supremum (the paper's (G10)); then
 * keep those on a closed circuit of cycling ((G9)).
 */
export function ultraSummit(omega: Nf): Nf[] {
	let s = toSummit(omega);
	const walked = new Set<string>();
	while (!walked.has(key(s))) {
		walked.add(key(s));
		s = cycling(s);
	}
	const I = inf(s);
	const S = sup(s);
	const reach = new Map<string, Nf>([[key(s), s]]);
	const queue = [s];
	while (queue.length) {
		const y = queue.pop()!;
		for (const w of DIVISOR_WORDS) {
			const d = braid(w);
			const z = times(times(inv(d), y), d);
			if (inf(z) !== I || sup(z) !== S || reach.has(key(z))) continue;
			reach.set(key(z), z);
			queue.push(z);
		}
	}
	return [...reach.values()].filter((y) => {
		let z = y;
		for (let k = 0; k < reach.size; k++) {
			z = cycling(z);
			if (key(z) === key(y)) return true;
		}
		return false;
	});
}

/** the infimum and supremum of the whole conjugacy class */
export function classBounds(x: Nf): { inf: number; sup: number } {
	const s = toSummit(x);
	return { inf: inf(s), sup: sup(s) };
}
/** do the two braids conjugate to each other? */
export function conjugateQ(x: Nf, y: Nf): boolean {
	if (exponentSum(x) !== exponentSum(y)) return false;
	const v = new Set(ultraSummit(y).map(key));
	const u = ultraSummit(x);
	return u.length === v.size && u.every((z) => v.has(key(z)));
}

/**
 * A conjugator: a word α of at most `reach` letters with β = α⁻¹ ω α, or null
 * when the search does not find one (it may exist, only longer).
 */
export function findConjugator(omega: Nf, beta: Nf, reach: number): Word | null {
	const mine = new Map(conjugates(omega, reach).map((o) => [key(o.x), o.alpha]));
	for (const o of conjugates(beta, reach)) {
		const g = mine.get(key(o.x));
		if (g) return [...g, ...invert(o.alpha)];
	}
	return null;
}
