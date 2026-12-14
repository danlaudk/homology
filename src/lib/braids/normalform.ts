// Garside's machine for the braid group Bₙ on any number of strands, via its
// simple elements (= permutations, Birman–Ko–Lee/classical correspondence):
// a positive braid in which every pair of strands crosses at most once is
// determined by the permutation it induces, and its length (number of
// crossings) is the number of inversions of that permutation. Δ is the
// half-twist, the permutation that reverses every strand's position; it is
// the unique longest simple element. Every braid has a left normal form
// Δᵖ·a₁⋯a_r with 1 ≺ a₁ ≺ ⋯ ≺ … left-weighted and no aᵢ equal to 1 or Δ; this
// file computes it, and the conjugacy invariants (cycling, sliding circuits)
// built from it. Nothing here knows about the DOM.

/** a signed, 1-indexed braid word: 2 = σ₂, −2 = σ₂⁻¹ */
export type Word = number[];
/** a permutation of {0, …, n − 1}: perm[k] is the final position of the strand that starts at position k */
export type Perm = number[];

export interface NF {
	n: number;
	/** inf(x): the power of Δ in front */
	p: number;
	/** the canonical (simple, positive, ≠ 1, ≠ Δ) factors, left to right */
	factors: Perm[];
}

export interface GarsideStep {
	label: string;
	tex: string;
	deltaPower: number;
	blocks: { word: Word; tag: 'input' | 'X' | 'deltaInv' | 'flipped' | 'A' | 'factor' }[];
}

// ── permutations ─────────────────────────────────────────────────────────

export function identityPerm(n: number): Perm {
	return Array.from({ length: n }, (_, i) => i);
}

/** the reversal: Δ's permutation */
export function delta(n: number): Perm {
	return Array.from({ length: n }, (_, i) => n - 1 - i);
}

const isIdentity = (s: Perm): boolean => s.every((v, i) => v === i);
const isDelta = (s: Perm): boolean => {
	const n = s.length;
	return s.every((v, i) => v === n - 1 - i);
};

/** a·b, reading a first then b: (ab)[k] = b[a[k]] */
export function compose(a: Perm, b: Perm): Perm {
	return a.map((v) => b[v]);
}

export function inversePerm(s: Perm): Perm {
	const out = new Array(s.length);
	s.forEach((v, i) => (out[v] = i));
	return out;
}

/** τ(s) = Δ⁻¹sΔ, applied k times (τ² = id, so only its parity matters) */
export function tau(s: Perm, k = 1): Perm {
	if (((k % 2) + 2) % 2 === 0) return s;
	const n = s.length;
	return s.map((_, i) => n - 1 - s[n - 1 - i]);
}

/** the permutation induced by a word (signs do not matter: over/under does not move strands) */
export function permOfWord(n: number, w: Word): Perm {
	const posOfLabel = identityPerm(n);
	const labelAtPos = identityPerm(n);
	for (const l of w) {
		const i = Math.abs(l) - 1;
		const left = labelAtPos[i];
		const right = labelAtPos[i + 1];
		labelAtPos[i] = right;
		labelAtPos[i + 1] = left;
		posOfLabel[right] = i;
		posOfLabel[left] = i + 1;
	}
	return posOfLabel;
}

/** the transposition perm of the i-th generator (1-indexed) in Bₙ */
function genPerm(n: number, i: number): Perm {
	const p = identityPerm(n);
	[p[i - 1], p[i]] = [p[i], p[i - 1]];
	return p;
}

/** the number of inversions = the length of the simple element */
export function lengthSimple(s: Perm): number {
	let c = 0;
	for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) if (s[i] > s[j]) c++;
	return c;
}

/** {i : σᵢ ≼ s} = positions where s has an adjacent inversion */
export function startingSet(s: Perm): number[] {
	const out: number[] = [];
	for (let i = 1; i < s.length; i++) if (s[i - 1] > s[i]) out.push(i);
	return out;
}

/** {i : s ≽ σᵢ} = starting set of s⁻¹ */
export function finishingSet(s: Perm): number[] {
	return startingSet(inversePerm(s));
}

/** a ≼ b for simple a, b: Inv(a) ⊆ Inv(b) as a set of crossed pairs */
export function isSimplePrefix(a: Perm, b: Perm): boolean {
	const n = a.length;
	for (let i = 0; i < n; i++)
		for (let j = i + 1; j < n; j++)
			if (a[i] > a[j] && !(b[i] > b[j])) return false;
	return true;
}

/** the simple c with s·c = Δ */
export function rightComplement(s: Perm): Perm {
	return compose(inversePerm(s), delta(s.length));
}

/** the greedy meet of two simples: a ∧ b */
export function meetSimple(a: Perm, b: Perm): Perm {
	const n = a.length;
	let c = identityPerm(n);
	for (let guard = 0; guard < n * n; guard++) {
		const cinv = inversePerm(c);
		const qa = compose(cinv, a);
		const qb = compose(cinv, b);
		let found = -1;
		for (let i = 1; i < n && found < 0; i++) if (qa[i - 1] > qa[i] && qb[i - 1] > qb[i]) found = i;
		if (found < 0) return c;
		c = compose(c, genPerm(n, found));
	}
	throw new Error('meetSimple did not converge');
}

/** the join of two simples: the smallest simple with both as prefixes, via ∂(a ∨ b) = ∂a ∧ ∂b */
export function joinSimple(a: Perm, b: Perm): Perm {
	return rightComplement(meetSimple(rightComplement(a), rightComplement(b)));
}

/** all simple elements of Bₙ (all of Sₙ), sorted by length then lexicographically */
export function allSimples(n: number): Perm[] {
	const out: Perm[] = [];
	const used = new Array(n).fill(false);
	const cur: number[] = [];
	const visit = () => {
		if (cur.length === n) {
			out.push([...cur]);
			return;
		}
		for (let k = 0; k < n; k++) {
			if (used[k]) continue;
			used[k] = true;
			cur.push(k);
			visit();
			cur.pop();
			used[k] = false;
		}
	};
	visit();
	out.sort((a, b) => lengthSimple(a) - lengthSimple(b) || (a.join() < b.join() ? -1 : a.join() > b.join() ? 1 : 0));
	return out;
}

/** a canonical positive word for a simple: repeatedly peel the smallest i in S(s) */
export function wordOfSimple(s: Perm): Word {
	let cur = [...s];
	const out: number[] = [];
	while (!isIdentity(cur)) {
		const i = startingSet(cur)[0];
		out.push(i);
		const next = [...cur];
		[next[i - 1], next[i]] = [next[i], next[i - 1]];
		cur = next;
	}
	return out;
}

// ── normal form ─────────────────────────────────────────────────────────

export const key = (x: NF): string => `${x.n}:${x.p}:${x.factors.map((f) => f.join('.')).join(',')}`;
export const nfKey = key;
export const nfEqual = (a: NF, b: NF): boolean => key(a) === key(b);

function trim(n: number, p: number, factors: Perm[]): NF {
	return { n, p, factors: factors.filter((f) => !isIdentity(f)) };
}

/**
 * Remove any factor that is already 1 (dropped) or already Δ (absorbed into
 * p, flipping everything to its left by τ) from a raw factor list. A factor
 * list built by hand, or by composing simples that happen to be Δ or 1 (e.g.
 * conjugating by Δ itself), is not otherwise caught by the pairwise
 * left-weighting below, which only notices a Δ that two neighbours *combine*
 * into.
 */
function stripStrayFactors(p0: number, f0: Perm[]): { p: number; f: Perm[] } {
	let p = p0;
	const f = [...f0];
	let i = 0;
	while (i < f.length) {
		if (isIdentity(f[i])) {
			f.splice(i, 1);
			continue;
		}
		if (isDelta(f[i])) {
			p += 1;
			for (let k = 0; k < i; k++) f[k] = tau(f[k], 1);
			f.splice(i, 1);
			continue;
		}
		i++;
	}
	return { p, f };
}

/** the NF of a single simple s (handles s = 1 and s = Δ, as well as a proper factor) */
export function fromSimple(n: number, s: Perm): NF {
	if (isIdentity(s)) return { n, p: 0, factors: [] };
	if (isDelta(s)) return { n, p: 1, factors: [] };
	return { n, p: 0, factors: [s] };
}

/** merge two already-left-weighted lists of simples (y after x), left-weighting the join */
function mergeFactors(n: number, p0: number, left: Perm[], right: Perm[]): NF {
	const stripped = stripStrayFactors(p0, [...left, ...right]);
	const f = stripped.f;
	let p = stripped.p;
	let i = 0;
	let guard = 0;
	while (i < f.length - 1) {
		if (++guard > 20000) throw new Error('normal form did not converge');
		const c = meetSimple(rightComplement(f[i]), f[i + 1]);
		if (isIdentity(c)) {
			i++;
			continue;
		}
		const p2 = compose(f[i], c);
		const q2 = compose(inversePerm(c), f[i + 1]);
		if (isDelta(p2)) {
			p += 1;
			for (let k = 0; k < i; k++) f[k] = tau(f[k], 1);
			const rest = isIdentity(q2) ? [] : [q2];
			f.splice(i, 2, ...rest);
		} else {
			f[i] = p2;
			if (isIdentity(q2)) f.splice(i + 1, 1);
			else f[i + 1] = q2;
		}
		i = Math.max(0, i - 1);
	}
	return trim(n, p, f);
}

/** x · y in normal form */
export function multiply(x: NF, y: NF): NF {
	const n = x.n;
	// Δᵖ F Δ^q G = Δ^{p+q} τ^q(F) G
	const left = y.p % 2 !== 0 ? x.factors.map((f) => tau(f, 1)) : x.factors;
	return mergeFactors(n, x.p + y.p, left, y.factors);
}

const ONE_OF = (n: number): NF => ({ n, p: 0, factors: [] });

function ofLetter(n: number, l: number): NF {
	const g = Math.abs(l);
	const gp = genPerm(n, g);
	if (l > 0) return { n, p: 0, factors: [gp] };
	// σ⁻¹ = Δ⁻¹ τ(∂σ)
	return { n, p: -1, factors: [tau(rightComplement(gp), 1)] };
}

export function normalForm(n: number, w: Word): NF {
	let x = ONE_OF(n);
	for (const l of w) x = multiply(x, ofLetter(n, l));
	return x;
}

/** the normal form, spelled out as a signed word: Δ's spelled out letter by letter */
export function nfToWord(x: NF): Word {
	const out: number[] = [];
	const dWord = wordOfSimple(delta(x.n));
	for (let i = 0; i < Math.abs(x.p); i++) {
		if (x.p > 0) out.push(...dWord);
		else out.push(...[...dWord].reverse().map((g) => -g));
	}
	for (const f of x.factors) out.push(...wordOfSimple(f));
	return out;
}

export function inverse(x: NF): NF {
	const w = nfToWord(x);
	const inv = [...w].reverse().map((l) => -l);
	return normalForm(x.n, inv);
}

export const conjugate = (x: NF, c: NF): NF => multiply(multiply(inverse(c), x), c);

function factorTeX(f: Perm): string {
	return wordOfSimple(f)
		.map((g) => `\\sigma_{${g}}`)
		.join('');
}

export function nfTeX(x: NF): string {
	const deltaPart = x.p === 0 ? '' : x.p === 1 ? '\\Delta' : `\\Delta^{${x.p}}`;
	const factorsStr = x.factors.map(factorTeX).join('\\cdot');
	if (deltaPart && factorsStr) return `${deltaPart}\\,${factorsStr}`;
	return deltaPart || factorsStr || '1';
}

// ── sliding circuits (conjugacy) ────────────────────────────────────────

/** p(x) = τ^p(x₁) ∧ ∂(x_r); the identity if x has no factors */
export function preferredPrefix(x: NF): Perm {
	const r = x.factors.length;
	if (r === 0) return identityPerm(x.n);
	return meetSimple(tau(x.factors[0], x.p), rightComplement(x.factors[r - 1]));
}

/** the cyclic sliding s(x) = p(x)⁻¹ x p(x) */
export function slide(x: NF): NF {
	return conjugate(x, fromSimple(x.n, preferredPrefix(x)));
}

export function slidingOrbit(x: NF): { orbit: NF[]; circuitStart: number } {
	const orbit: NF[] = [x];
	const seen = new Map<string, number>([[key(x), 0]]);
	let cur = x;
	for (let guard = 0; guard < 5000; guard++) {
		cur = slide(cur);
		const k = key(cur);
		if (seen.has(k)) return { orbit, circuitStart: seen.get(k)! };
		seen.set(k, orbit.length);
		orbit.push(cur);
	}
	throw new Error('sliding orbit did not converge');
}

/** does iterating slide from z return to z? (z lies in a sliding circuit) */
function inCircuit(z: NF): boolean {
	const k0 = key(z);
	const seen = new Set<string>([k0]);
	let cur = z;
	for (let guard = 0; guard < 5000; guard++) {
		cur = slide(cur);
		const k = key(cur);
		if (k === k0) return true;
		if (seen.has(k)) return false;
		seen.add(k);
	}
	return false;
}

export function slidingCircuitsSet(
	x: NF,
	cap = 2000
): { elements: NF[]; edges: { from: number; to: number; by: Perm }[]; truncated: boolean } {
	const { orbit, circuitStart } = slidingOrbit(x);
	const seed = orbit[circuitStart];
	const elements: NF[] = [seed];
	const index = new Map<string, number>([[key(seed), 0]]);
	const edges: { from: number; to: number; by: Perm }[] = [];
	const simples = allSimples(x.n).filter((s) => !isIdentity(s));
	let truncated = false;
	let head = 0;
	while (head < elements.length) {
		if (elements.length >= cap) {
			truncated = true;
			break;
		}
		const from = elements[head];
		const fromIdx = head;
		for (const c of simples) {
			const y = conjugate(from, fromSimple(x.n, c));
			if (!inCircuit(y)) continue;
			const k = key(y);
			let toIdx = index.get(k);
			if (toIdx === undefined) {
				if (elements.length >= cap) {
					truncated = true;
					continue;
				}
				toIdx = elements.length;
				index.set(k, toIdx);
				elements.push(y);
			}
			edges.push({ from: fromIdx, to: toIdx, by: c });
		}
		head++;
	}
	return { elements, edges, truncated };
}

/** the conjugator (as a NF, c with conjugate(x, c) = y) accumulated along a slide path from z to its first repeat */
function slideToConjugator(z: NF): { tilde: NF; conj: NF } {
	let cur = z;
	let conj = ONE_OF(z.n);
	const seen = new Map<string, number>([[key(z), 0]]);
	for (let guard = 0; guard < 5000; guard++) {
		const p = fromSimple(z.n, preferredPrefix(cur));
		conj = multiply(conj, p);
		cur = conjugate(cur, p);
		const k = key(cur);
		if (seen.has(k)) return { tilde: cur, conj };
		seen.set(k, guard + 1);
	}
	throw new Error('slideToConjugator did not converge');
}

export function areConjugate(x: NF, y: NF): { conjugate: boolean; conjugator?: NF; yTilde: NF } {
	const { tilde: yTilde, conj: q } = slideToConjugator(y);
	// BFS over SC(x), tracking the accumulated conjugator from x's circuit seed to each element
	const { orbit, circuitStart } = slidingOrbit(x);
	const seed = orbit[circuitStart];
	// conjugator taking x to seed: the product of preferred prefixes along x's own slide path
	let conjXToSeed = ONE_OF(x.n);
	{
		let cur = x;
		for (let i = 0; i < circuitStart; i++) {
			const p = fromSimple(x.n, preferredPrefix(cur));
			conjXToSeed = multiply(conjXToSeed, p);
			cur = conjugate(cur, p);
		}
	}
	const elements: NF[] = [seed];
	const conjFromSeed: NF[] = [ONE_OF(x.n)];
	const index = new Map<string, number>([[key(seed), 0]]);
	const simples = allSimples(x.n).filter((s) => !isIdentity(s));
	let head = 0;
	const cap = 4000;
	let foundAt = index.get(key(yTilde));
	while (head < elements.length && foundAt === undefined) {
		const from = elements[head];
		const fromConj = conjFromSeed[head];
		for (const c of simples) {
			const cNF = fromSimple(x.n, c);
			const z = conjugate(from, cNF);
			if (!inCircuit(z)) continue;
			const k = key(z);
			if (index.has(k)) continue;
			if (elements.length >= cap) continue;
			const idx = elements.length;
			index.set(k, idx);
			elements.push(z);
			conjFromSeed.push(multiply(fromConj, cNF));
			if (k === key(yTilde)) {
				foundAt = idx;
				break;
			}
		}
		head++;
	}
	if (foundAt === undefined) return { conjugate: false, yTilde };
	const c1 = multiply(conjXToSeed, conjFromSeed[foundAt]);
	const conjugator = multiply(c1, inverse(q));
	return { conjugate: true, conjugator, yTilde };
}

// ── step-through of Garside's trick (§4.1), for a figure's stage display ──

function sigmaTeX(l: number): string {
	return l > 0 ? `\\sigma_{${l}}` : `\\sigma_{${-l}}^{-1}`;
}

export function garsideSteps(n: number, w: Word): GarsideStep[] {
	const steps: GarsideStep[] = [];
	steps.push({
		label: 'the word as given',
		tex: w.map(sigmaTeX).join('\\,'),
		deltaPower: 0,
		blocks: w.map((l) => ({ word: [l], tag: 'input' as const }))
	});

	// step 1: every σᵢ⁻¹ ↦ Xᵢ Δ⁻¹
	type Atom = { word: Word; tag: GarsideStep['blocks'][number]['tag'] };
	const atoms: Atom[] = [];
	for (const l of w) {
		if (l > 0) atoms.push({ word: [l], tag: 'input' });
		else {
			const g = -l;
			const X = wordOfSimple(rightComplement(genPerm(n, g)));
			atoms.push({ word: X, tag: 'X' });
			atoms.push({ word: [], tag: 'deltaInv' });
		}
	}
	steps.push({
		label: 'every σᵢ⁻¹ becomes Xᵢ·Δ⁻¹, with Xᵢ = ∂(σᵢ)',
		tex: atoms.map((a) => (a.tag === 'deltaInv' ? '\\Delta^{-1}' : a.word.map(sigmaTeX).join('\\,'))).filter(Boolean).join('\\,'),
		deltaPower: 0,
		blocks: atoms
	});

	// step 2: move every Δ⁻¹ to the front; everything it passes is flipped by τ
	let k = 0;
	let A0: number[] = [];
	for (const a of atoms) {
		if (a.tag === 'deltaInv') {
			k++;
			A0 = A0.map((g) => n - g);
		} else A0 = [...A0, ...a.word];
	}
	steps.push({
		label: `the Δ⁻¹'s gathered at the front, flipping what they pass`,
		tex: `\\Delta^{${-k}}\\,${A0.map(sigmaTeX).join('\\,') || '1'}`,
		deltaPower: -k,
		blocks: [{ word: A0, tag: 'A' }]
	});

	// step 3: extract leading Δ's from A0 (A0 is positive, so this is just the
	// normal form of a positive word: run the same insertion algorithm)
	let positive = ONE_OF(n);
	for (const g of A0) positive = multiply(positive, ofLetter(n, g));
	const p = -k + positive.p;
	steps.push({
		label: `Δ extracted from the front while Δ ≼ A, until Δ ⋠ A`,
		tex: `\\Delta^{${p}}\\,${positive.factors.map(factorTeX).join('\\,') || '1'}`,
		deltaPower: p,
		blocks: [{ word: positive.factors.flatMap(wordOfSimple), tag: 'A' }]
	});

	// step 4: the left normal form
	steps.push({
		label: 'the left normal form Δᵖ a₁⋯a_r',
		tex: nfTeX({ n, p, factors: positive.factors }),
		deltaPower: p,
		blocks: positive.factors.map((f) => ({ word: wordOfSimple(f), tag: 'factor' as const }))
	});

	return steps;
}
