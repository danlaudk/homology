// Temporary probe for hypothesis 3 (one inverted letter). Not part of the
// engine; delete after use. Everything is counted, nothing is hand-computed.
import { describe, expect, it } from 'vitest';
import {
	complement,
	descentsOf,
	flip,
	GENS,
	generator,
	isLeftGreedyPair,
	leftNormalForm,
	ONE,
	OMEGA,
	pair,
	permWord,
	rightDescents,
	run,
	step,
	type Normal
} from './descent';
import { permWord, type Perm } from './config';

const same = (a: Perm, b: Perm): boolean => permWord(a) === permWord(b);
const isOmega = (p: Perm): boolean => same(p, OMEGA);

// ── normal form of a word with inverses (independent of the descent machine) ──

function settle(x: Normal, k: number): Normal {
	const f = [...x.factors];
	let inf = x.inf;
	while (k >= 1 && !isLeftGreedyPair(f[k - 1], f[k])) {
		const r = pair(f[k - 1], f[k]);
		f.splice(k - 1, 2, ...r.factors);
		if (r.inf === 1) {
			for (let j = 0; j < k - 1; j++) f[j] = flip(f[j]);
			inf += 1;
		}
		// a pair may merge into Δ outright: then the list shrinks by two
		k = Math.min(k - 1, f.length - 1);
	}
	return { inf, factors: f };
}
function append(x: Normal, i: number): Normal {
	if (!x.factors.length) return { inf: x.inf, factors: [generator(i)] };
	const f = x.factors.slice(0, -1);
	const r = pair(x.factors.at(-1)!, generator(i));
	if (r.inf === 0) return settle({ inf: x.inf, factors: [...f, ...r.factors] }, f.length);
	const flipped = f.map(flip);
	if (!r.factors.length) return { inf: x.inf + 1, factors: flipped };
	return settle({ inf: x.inf + 1, factors: [...flipped, ...r.factors] }, flipped.length);
}
/** x·σᵢ⁻¹ = Δ^{p−1}·τ(A₁)…τ(A_r)·τ(∂σᵢ), and τ(∂σᵢ) = ∂σ_{4−i} */
function appendInv(x: Normal, i: number): Normal {
	const g = complement(generator(4 - i));
	const f = x.factors.map(flip);
	return settle({ inf: x.inf - 1, factors: [...f, g] }, f.length);
}
function normalForm(word: number[]): Normal {
	let x: Normal = { inf: 0, factors: [] };
	for (const a of word) x = a > 0 ? append(x, a) : appendInv(x, -a);
	return x;
}
const eq = (a: Normal, b: Normal): boolean => a.inf === b.inf && a.factors.length === b.factors.length && a.factors.every((p, j) => same(p, b.factors[j]));

// ── random ──
function rng(seed: number): () => number {
	let s = seed >>> 0;
	return () => {
		s = (s + 0x6d2b79f5) >>> 0;
		let t = s;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
const rev = <T,>(a: T[]): T[] => [...a].reverse();

describe('probe for hypothesis 3', () => {
	it('counts', () => {
		const R = rng(20261206);
		const pick = (n: number) => Math.floor(R() * n);
		const randPos = (len: number) => Array.from({ length: len }, () => 1 + pick(3));
		const randSigned = (len: number) => Array.from({ length: len }, () => [1, 2, 3, -1, -2, -3][pick(6)]);
		const out: string[] = [];
		const log = (s: string) => out.push(s);

		// ── 0. is the general normal form right? ──
		let bad = 0;
		let n0 = 0;
		for (let t = 0; t < 3000; t++) {
			const w = randPos(pick(14));
			if (!eq(normalForm(w), leftNormalForm(w))) bad++;
			n0++;
		}
		log(`0a positive words: normalForm ≠ leftNormalForm on ${bad} of ${n0}`);
		bad = 0;
		n0 = 0;
		for (let t = 0; t < 3000; t++) {
			const w = randSigned(pick(16));
			const nf = normalForm(w);
			const at = pick(w.length + 1);
			const i = 1 + pick(3);
			const withPair = [...w.slice(0, at), i, -i, ...w.slice(at)];
			if (!eq(normalForm(withPair), nf)) bad++;
			// σ₁σ₃ = σ₃σ₁ with any signs
			for (const s of [1, -1]) {
				const u = [...w];
				for (let j = 0; j + 1 < u.length; j++) {
					if (u[j] === s && u[j + 1] === -3 * s) {
						const v = [...u];
						v[j] = -3 * s;
						v[j + 1] = s;
						if (!eq(normalForm(v), nf)) bad++;
					}
					if (u[j] === 3 * s && u[j + 1] === -s) {
						const v = [...u];
						v[j] = -s;
						v[j + 1] = 3 * s;
						if (!eq(normalForm(v), nf)) bad++;
					}
				}
			}
			// inverse: nf(w)·nf(w⁻¹) = identity
			const x = normalForm(w);
			const y = normalForm([...rev(w)].map((a) => -a));
			const prod = normalForm([...w, ...rev(w).map((a) => -a)]);
			if (prod.inf !== 0 || prod.factors.length !== 0) bad++;
			void x; void y;
			n0++;
		}
		log(`0b signed words: relation/identity failures on ${bad} of ${n0}`);

		// ── 0c. the rotation lemma: uσᵢ⁻¹v ≥ 1 ⟺ σᵢ ≼ v·u ──
		bad = 0;
		n0 = 0;
		let posCount = 0;
		for (let t = 0; t < 20000; t++) {
			const u = randPos(pick(13));
			const v = randPos(pick(13));
			const i = 1 + pick(3);
			const lhs = normalForm([...u, -i, ...v]).inf >= 0;
			const rhs = rightDescents([...rev(u), ...rev(v)]).includes(i);
			if (lhs !== rhs) {
				bad++;
				if (bad <= 6) {
					const y = normalForm([-i, ...v, ...rev(u).map((a) => -a)]);
					const z = normalForm([...v, ...u, -i]);
					const xu = normalForm([...u, ...v, -i]);
					log(`   mismatch: u=${u.join('')} i=${i} v=${v.join('')} | inf(x)=${normalForm([...u, -i, ...v]).inf} inf(σᵢ⁻¹vu⁻¹)=${y.inf} inf(vuσᵢ⁻¹)=${z.inf} inf(uvσᵢ⁻¹)=${xu.inf} | machine D_L(vu)=${[...new Set(rightDescents([...rev(u), ...rev(v)]))].join('')} inf(vu)=${leftNormalForm([...v, ...u]).inf}`);
				}
			}
			if (lhs) posCount++;
			n0++;
		}
		log(`0c rotation lemma: mismatches ${bad} of ${n0}; positive share ${posCount}`);

		// ── A. is the machine's state a function of the last W letters (when not Δ)? ──
		const WMAX = 10;
		const maps = Array.from({ length: WMAX + 1 }, () => new Map<string, Set<string>>());
		const mapsLong = Array.from({ length: WMAX + 1 }, () => new Map<string, Set<string>>());
		let frontier: { w: string; s: Perm }[] = [{ w: '', s: ONE }];
		const total = [1];
		const absorbed = [0];
		for (let len = 0; len < 12; len++) {
			const next: { w: string; s: Perm }[] = [];
			for (const { w, s } of frontier) {
				if (isOmega(s)) absorbed[absorbed.length - 1]++;
				else {
					for (let W = 1; W <= WMAX; W++) {
						const key = w.slice(-W);
						const set = maps[W].get(key) ?? new Set<string>();
						set.add(permWord(s));
						maps[W].set(key, set);
						if (len >= 9) {
							const setL = mapsLong[W].get(key) ?? new Set<string>();
							setL.add(permWord(s));
							mapsLong[W].set(key, setL);
						}
					}
				}
				for (const i of GENS) next.push({ w: w + i, s: step(s, i) });
			}
			if (len < 11) {
				total.push(next.length);
				absorbed.push(0);
			}
			frontier = next;
		}
		const lineA = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
			.map((W) => `W=${W}:${[...maps[W].values()].filter((s) => s.size > 1).length}/${maps[W].size}`)
			.join('  ');
		log(`A1 conflicting keys / keys, words of length ≤ 11, non-Δ: ${lineA}`);
		const lineA2 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
			.map((W) => `W=${W}:${[...mapsLong[W].values()].filter((s) => s.size > 1).length}`)
			.join('  ');
		log(`A2 same, words of length 9–11 only: ${lineA2}`);
		// a concrete conflicting pair for the smallest W that still has one
		for (let W = 1; W <= WMAX; W++) {
			let shown = 0;
			for (const [key, set] of maps[W]) {
				if (set.size > 1 && key.length === W) {
					log(`A3 W=${W} example: last ${W} letters "${key}" give states {${[...set].join(', ')}}`);
					if (++shown >= 2) break;
				}
			}
		}
		log(`B0 share of all positive words whose state is Δ, by length: ${total
			.map((n, k) => `${k}:${((absorbed[k] / n) * 100).toFixed(1)}%`)
			.join(' ')}`);

		// ── B. random long words: how fast does the label go flat (H1)? ──
		for (const len of [12, 24, 36]) {
			const cnt = Array(len + 1).fill(0);
			const T = 2000;
			for (let t = 0; t < T; t++) {
				const w = randPos(len);
				const st = run(w);
				for (let k = 1; k <= len; k++) if (isOmega(st[k])) cnt[k]++;
			}
			log(`B1 length ${len}: prefixes with D_R = all three, k = 6,12,18,24,30,36: ${[6, 12, 18, 24, 30, 36].filter((k) => k <= len).map((k) => `${k}:${((cnt[k] / T) * 100).toFixed(1)}%`).join(' ')}`);
		}

		// ── C. the one-inverted-letter family ──
		const W = 8;
		for (const len of [12, 24, 36]) {
			const T = 3000;
			let n = 0;
			let one = 0;
			let decidedB = 0;
			let viaC = 0;
			let lemmaBad = 0;
			// final position only
			let fOne = 0;
			let fDecB = 0;
			let fViaC = 0;
			let fShortV = 0; // final position with |v| < W
			const keyTrue = new Map<string, Set<number>>();
			const keyB = new Map<string, number[]>();
			const keyHop = new Map<string, number[]>();
			const add = (m: Map<string, number[]>, k: string, v: number) => m.set(k, [...(m.get(k) ?? []), v]);
			const addS = (m: Map<string, Set<number>>, k: string, v: number) => {
				const s = m.get(k) ?? new Set<number>();
				s.add(v);
				m.set(k, s);
			};
			const maj = (m: Map<string, number[]>) => {
				let right = 0;
				let tot = 0;
				for (const vs of m.values()) {
					const ones = vs.reduce((a, b) => a + b, 0);
					right += Math.max(ones, vs.length - ones);
					tot += vs.length;
				}
				return tot ? right / tot : 0;
			};
			for (let t = 0; t < T; t++) {
				const w = randPos(len);
				const q = pick(len);
				const i = 1 + pick(3);
				const u = w.slice(0, q);
				const v = w.slice(q + 1);
				const ru = rev(u);
				let check: boolean[] | null = null;
				if (t < 300) {
					check = [];
					for (let j = 0; j <= v.length; j++) check.push(normalForm([...u, -i, ...v.slice(0, j)]).inf >= 0);
				}
				// state of rev(u), then read v backwards one letter at a time
				let s = run(ru).at(-1)!;
				const states = [s];
				for (let j = v.length - 1; j >= 0; j--) {
					s = step(s, v[j]);
					states.push(s);
				}
				for (let j = 1; j <= v.length; j++) {
					// prefix u σᵢ⁻¹ v[0..j)
					const st = states[v.length - j];
					const label = descentsOf(st).includes(i) ? 1 : 0;
					const decB = rightDescents(rev(v.slice(0, j))).includes(i) ? 1 : 0;
					if (check) {
						if (label !== (check[j] ? 1 : 0)) lemmaBad++;
					}
					n++;
					one += label;
					decidedB += decB;
					if (!decB && label === 1) viaC++;
					if (j === v.length) {
						fOne += label;
						fDecB += decB;
						if (!decB && label === 1) fViaC++;
						if (v.length < W) fShortV++;
						addS(keyTrue, `${i}|${v.slice(0, W).join('')}|${u.slice(0, W).join('')}`, label);
						add(keyB, `${i}|${v.slice(0, W).join('')}`, label);
						add(keyHop, `${i}|${u.slice(0, W).join('')}|${v.slice(-W).join('')}|${v.length < W ? 's' : 'l'}`, label);
					}
				}
			}
			const conflictsTrue = [...keyTrue.values()].filter((s) => s.size > 1).length;
			log(
				`C length ${len}: prefixes after the inverted letter: n=${n}, positive ${(one / n).toFixed(3)}, ` +
					`decided by the W letters after it alone ${(decidedB / n).toFixed(3)}, ` +
					`open there and positive via the word start ${(viaC / n).toFixed(3)}, lemma mismatches ${lemmaBad}`
			);
			log(
				`C length ${len}, final prefix: positive ${(fOne / T).toFixed(3)}, ` +
					`decided after q alone ${(fDecB / T).toFixed(3)}, positive via word start ${(fViaC / T).toFixed(3)}, ` +
					`|v|<W in ${(fShortV / T).toFixed(3)}; ` +
					`three-site feature: ${conflictsTrue} conflicting keys of ${keyTrue.size}; ` +
					`accuracy of best rule from (i, ${W} letters after q) alone: ${maj(keyB).toFixed(3)}; ` +
					`from (i, first ${W} letters of the word, last ${W} letters before the end): ${maj(keyHop).toFixed(3)}`
			);
		}

		console.log(out.join('\n'));
		expect(bad).toBe(0);
	}, 120000);
});
