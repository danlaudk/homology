// Temporary probe `inv`. Not part of the engine; delete after use.
// Is u·σᵢ⁻¹·v (one inverted letter inside a positive word) positive, and is
// that decided by the positive machine alone? Everything is counted, nothing
// is hand-computed.
import { describe, expect, it } from 'vitest';
import {
	canonicalWord,
	complement,
	DELTA_WORD,
	flip,
	generator,
	isLeftGreedyPair,
	leftNormalForm,
	ONE,
	OMEGA,
	pair,
	run,
	step,
	type Normal,
	type PosWord
} from './descent';
import { permWord, type Perm } from './config';

const same = (a: Perm, b: Perm): boolean => permWord(a) === permWord(b);
const isOmega = (p: Perm): boolean => same(p, OMEGA);
const eq = (a: Normal, b: Normal): boolean =>
	a.inf === b.inf && a.factors.length === b.factors.length && a.factors.every((p, j) => same(p, b.factors[j]!));

// ── normal form of a word with inverses (copied from probe-h3.test.ts) ──

function settle(x: Normal, k: number): Normal {
	const f = [...x.factors];
	let inf = x.inf;
	while (k >= 1 && !isLeftGreedyPair(f[k - 1]!, f[k]!)) {
		const r = pair(f[k - 1]!, f[k]!);
		f.splice(k - 1, 2, ...r.factors);
		if (r.inf === 1) {
			for (let j = 0; j < k - 1; j++) f[j] = flip(f[j]!);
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
const nfKey = (x: Normal): string => `${x.inf}|${x.factors.map(permWord).join(',')}`;

// ── random ──
const SEED = 6012026;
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
const R = rng(SEED);
const pick = (n: number): number => Math.floor(R() * n);
const randPos = (len: number): number[] => Array.from({ length: len }, () => 1 + pick(3));

// ── the criterion ──

/** spellings of ∂σᵢ, i = 1, 2, 3 */
const PARTIAL: PosWord[] = [1, 2, 3].map((i) => canonicalWord(complement(generator(i))));
/** τ⁻¹(v): every letter j replaced by 4 − j */
const flipWord = (v: readonly number[]): number[] => v.map((j) => 4 - j);
/** P = u·∂(σᵢ)·τ⁻¹(v) */
const pWord = (u: readonly number[], i: number, v: readonly number[]): number[] => [...u, ...PARTIAL[i - 1], ...flipWord(v)];
/** does Δ divide the positive word, by the machine */
const machineDivides = (word: PosWord): boolean => isOmega(run(word).at(-1)!);
/**
 * lab[k] = does Δ divide u·∂σᵢ·τ⁻¹(v[0..k)), for k = 0..|v|; so lab[0] says
 * whether Δ divides u·∂σᵢ alone and lab[|v|] is the label of u·σᵢ⁻¹·v
 */
function labels(u: readonly number[], i: number, v: readonly number[]): boolean[] {
	let s: Perm = ONE;
	for (const a of u) s = step(s, a);
	for (const a of PARTIAL[i - 1]) s = step(s, a);
	const lab = [isOmega(s)];
	for (const j of v) {
		s = step(s, 4 - j);
		lab.push(isOmega(s));
	}
	return lab;
}

const pct = (x: number, d = 1): string => `${(100 * x).toFixed(d)}%`;
const now = (): number => performance.now();
const w = (n: number): string => n.join('');

describe('probe inv: one inverted letter', () => {
	it(
		'1. the criterion against normalForm',
		() => {
			const t0 = now();
			const out: string[] = [];
			const log = (s: string) => out.push(s);
			for (let i = 1; i <= 3; i++) log(`∂σ${i} is spelled ${w(PARTIAL[i - 1])} (length ${PARTIAL[i - 1].length})`);

			// sanity checks of the two identities used, through normalForm only
			const invDelta = DELTA_WORD.map((a) => -a);
			let sanity = 0;
			let checks = 0;
			for (let i = 1; i <= 3; i++) {
				checks++;
				if (!eq(normalForm([...PARTIAL[i - 1], ...invDelta]), normalForm([-i]))) sanity++;
			}
			for (let t = 0; t < 2000; t++) {
				const v = randPos(pick(30));
				checks++;
				if (!eq(normalForm([...invDelta, ...v]), normalForm([...flipWord(v), ...invDelta]))) sanity++;
			}
			log(`sanity (∂σᵢ·Δ⁻¹ = σᵢ⁻¹, Δ⁻¹·v = τ⁻¹(v)·Δ⁻¹ by normal form): ${sanity} failures in ${checks} checks`);

			// random samples: label by normalForm against the machine
			let bad = 0;
			let badInf = 0;
			let badFull = 0;
			let badMachine = 0;
			let n = 0;
			let pos = 0;
			let minExp = Infinity;
			const byExp = new Map<number, [number, number]>();
			const runBatch = (T: number, maxLen: number): void => {
				for (let t = 0; t < T; t++) {
					const u = randPos(pick(maxLen + 1));
					const v = randPos(pick(maxLen + 1));
					const i = 1 + pick(3);
					const x = normalForm([...u, -i, ...v]);
					const nfP = leftNormalForm(pWord(u, i, v));
					const byNF = x.inf >= 0;
					const byMachine = machineDivides(pWord(u, i, v));
					const e = u.length + v.length - 1;
					const c = byExp.get(e) ?? [0, 0];
					c[1]++;
					if (byNF) c[0]++;
					byExp.set(e, c);
					if (byNF !== byMachine) {
						bad++;
						if (bad <= 8) log(`   MISMATCH u=${w(u)} i=${i} v=${w(v)}: inf(x)=${x.inf} inf(P)=${nfP.inf} machine=${byMachine}`);
					}
					// x = P·Δ⁻¹, so inf(x) = inf(P) − 1 and nf(x) = Δ^{inf(P)−1}·τ(A₁)…τ(A_r)
					if (x.inf !== nfP.inf - 1) badInf++;
					if (!eq(x, { inf: nfP.inf - 1, factors: nfP.factors.map(flip) })) badFull++;
					if (byMachine !== nfP.inf >= 1) badMachine++;
					if (byNF) {
						pos++;
						if (e < minExp) minExp = e;
					}
					n++;
				}
			};
			runBatch(60000, 14);
			log(`1a u, v of length 0..14: ${n} samples, positive ${pos} (${pct(pos / n, 2)}), criterion vs normalForm mismatches ${bad}`);
			log(`   x vs P·Δ⁻¹ by normal form: inf mismatches ${badInf}, full normal form mismatches ${badFull}; machine vs leftNormalForm(P) ≥ Δ: ${badMachine}`);
			log(`   smallest exponent sum of a positive sample: ${minExp}; positive share by exponent sum of x: ${[...byExp].sort((a, b) => a[0] - b[0]).map(([e, c]) => `${e}:${pct(c[0] / c[1], 0)}(${c[1]})`).join(' ')}`);
			const n1 = n;
			runBatch(12000, 36);
			log(`1b u, v of length 0..36, ${n - n1} more samples: positive share in this batch ${pos} cumulative (${pct((pos - 0) / n, 2)} of all ${n}); mismatches so far ${bad} (+${badInf} inf, ${badFull} full, ${badMachine} machine)`);
			log(`   time ${((now() - t0) / 1000).toFixed(1)} s`);
			console.log(out.join('\n'));
			expect(bad + badInf + badFull + badMachine + sanity).toBe(0);
		},
		120000
	);

	it(
		'1c. exhaustive at exponent sum ≤ 8, against all positive words',
		() => {
			const t0 = now();
			const out: string[] = [];
			const log = (s: string) => out.push(s);
			const EMAX = 8;
			const ALL: number[][][] = [[[]]];
			for (let e = 1; e <= EMAX + 1; e++) ALL.push(ALL[e - 1].flatMap((z) => [1, 2, 3].map((a) => [...z, a])));
			let bad = 0;
			let n = 0;
			let pos = 0;
			for (let E = 0; E <= EMAX; E++) {
				// the positive braids of exponent sum E, as normal forms
				const S = new Set<string>();
				for (const z of ALL[E]) S.add(nfKey(leftNormalForm(z)));
				let nE = 0;
				let posE = 0;
				let badE = 0;
				let posByI = [0, 0, 0, 0];
				for (let a = 0; a <= E + 1; a++) {
					const b = E + 1 - a;
					for (const u of ALL[a])
						for (let i = 1; i <= 3; i++) {
							const base = appendInv(leftNormalForm(u), i);
							for (const v of ALL[b]) {
								let x = base;
								for (const c of v) x = append(x, c);
								const inS = S.has(nfKey(x));
								const byNF = x.inf >= 0;
								const byMachine = machineDivides(pWord(u, i, v));
								nE++;
								if (inS !== byNF || byNF !== byMachine) {
									badE++;
									if (badE <= 5) log(`   MISMATCH u=${w(u)} i=${i} v=${w(v)}: in S ${inS}, inf ${x.inf}, machine ${byMachine}`);
								}
								if (byNF) {
									posE++;
									posByI[i]++;
								}
							}
						}
				}
				log(`1c exponent sum ${E}: ${nE} samples, positive ${posE} (by i: ${posByI.slice(1).join('/')}), mismatches ${badE}`);
				n += nE;
				pos += posE;
				bad += badE;
			}
			log(`1c total: ${n} samples, positive ${pos} (${pct(pos / n, 2)}), mismatches ${bad}; time ${((now() - t0) / 1000).toFixed(1)} s`);
			console.log(out.join('\n'));
			expect(bad).toBe(0);
		},
		120000
	);

	// ── 2–4. balance, where the label is decided, one hop ──

	interface Sample {
		i: number;
		q: number;
		u: number[];
		v: number[];
		lab: boolean[];
		label: boolean;
		/** Δ does not divide u·∂σᵢ: the label is still open when the letter is read */
		open: boolean;
	}
	interface KeyStats {
		keys: number;
		conf: number;
		inConf: number;
		acc: number;
		single: number;
		nNS: number;
		accNS: number;
		cov: number;
		accHO: number;
	}
	const keyOf = (s: Sample, W: number, withQ: boolean): string =>
		`${withQ ? `${s.q}|` : ''}${s.i}|${w(s.u.slice(0, W))}|${w(s.v.slice(-W))}`;
	/** the majority rule per key, learned and judged on the same samples, and learned on the first half and judged on the unseen second half */
	function keyStats(items: Sample[], W: number, withQ: boolean): KeyStats {
		const m = new Map<string, [number, number]>();
		const add = (map: Map<string, [number, number]>, s: Sample): void => {
			const k = keyOf(s, W, withQ);
			const c = map.get(k) ?? [0, 0];
			c[s.label ? 0 : 1]++;
			map.set(k, c);
		};
		for (const s of items) add(m, s);
		let conf = 0;
		let inConf = 0;
		let right = 0;
		let single = 0;
		let nNS = 0;
		let rightNS = 0;
		for (const [o, z] of m.values()) {
			const n = o + z;
			if (o > 0 && z > 0) {
				conf++;
				inConf += n;
			}
			if (n === 1) single++;
			else {
				nNS += n;
				rightNS += Math.max(o, z);
			}
			right += Math.max(o, z);
		}
		const half = items.length >> 1;
		const train = new Map<string, [number, number]>();
		for (const s of items.slice(0, half)) add(train, s);
		let cov = 0;
		let hit = 0;
		for (const s of items.slice(half)) {
			const c = train.get(keyOf(s, W, withQ));
			if (!c) continue;
			cov++;
			if ((c[0] >= c[1]) === s.label) hit++;
		}
		return {
			keys: m.size,
			conf,
			inConf: items.length ? inConf / items.length : NaN,
			acc: items.length ? right / items.length : NaN,
			single,
			nNS,
			accNS: nNS ? rightNS / nNS : NaN,
			cov: items.length - half ? cov / (items.length - half) : NaN,
			accHO: cov ? hit / cov : NaN
		};
	}
	const keyLine = (k: KeyStats): string =>
		`keys ${k.keys}, conflicting ${k.conf}, samples in a conflicting key ${pct(k.inConf)}, majority accuracy ${pct(k.acc, 2)} ` +
		`(singletons ${k.single}; on the ${k.nNS} samples in non-singleton keys ${pct(k.accNS)}; held-out: covers ${pct(k.cov)} with accuracy ${pct(k.accHO)})`;

	it(
		'2–4. balance, where the label is decided, one hop',
		() => {
			const t0 = now();
			const out: string[] = [];
			const log = (s: string) => out.push(s);
			let bad = 0;
			let checkN = 0;
			for (const len of [12, 24, 36]) {
				const T = 3000;
				const samples: Sample[] = [];
				let pairs = 0;
				let pairOnes = 0;
				let finalOnes = 0;
				let vZero = 0;
				let finalOnesV = 0;
				let dec0 = 0;
				let dec0Bad = 0;
				const byQ0 = Array.from({ length: len }, () => [0, 0]);
				for (let t = 0; t < T; t++) {
					const word = randPos(len);
					const q = pick(len);
					const i = 1 + pick(3);
					const u = word.slice(0, q);
					const v = word.slice(q + 1);
					const lab = labels(u, i, v);
					const L = v.length;
					if (t < 200) for (let k = 0; k <= L; k++) {
						checkN++;
						if (lab[k] !== normalForm([...u, -i, ...v.slice(0, k)]).inf >= 0) bad++;
					}
					pairs += L;
					for (let k = 1; k <= L; k++) pairOnes += lab[k] ? 1 : 0;
					if (lab[L]) finalOnes++;
					if (L === 0) vZero++;
					else if (lab[L]) finalOnesV++;
					byQ0[q]![1]++;
					if (lab[0]) {
						dec0++;
						byQ0[q]![0]++;
						if (!lab[L]) dec0Bad++;
					}
					samples.push({ i, q, u, v, lab, label: lab[L], open: !lab[0] });
				}
				log(`\n== ℓ=${len}, ${T} samples (seed ${SEED}) ==`);
				log(
					`2  label 1 over all (sample,k), 1≤k≤|v|: ${pct(pairOnes / pairs, 2)} (${pairs} pairs); ` +
						`at k=|v|: ${pct(finalOnes / T, 2)} (${finalOnes} of ${T}; with |v|=0 in ${vZero} samples, ` +
						`among samples with |v|≥1: ${pct(finalOnesV / (T - vZero), 2)})`
				);
				log(`2  Δ | u·∂σᵢ alone (label 1 whatever follows): ${pct(dec0 / T, 2)} (${dec0}); label 0 at k=|v| among those: ${dec0Bad}`);
				log(`   that share by position q of the inverted letter: ${byQ0.map(([o, n]) => `${Math.round((100 * o) / n)}`).join(' ')}`);

				// the open samples
				const open = samples.filter((s) => s.open);
				const noCancel = open.filter((s) => s.v.length === 0 || s.v[0] !== s.i);
				const profile = (fam: Sample[], name: string): void => {
					const n = fam.length;
					let fin = 0;
					let c3 = 0;
					let c6 = 0;
					let c9 = 0;
					let later = 0;
					let never = 0;
					let at1 = 0;
					let at1cancel = 0;
					const oN = new Float64Array(len + 1);
					const oO = new Float64Array(len + 1);
					const hN = new Float64Array(len + 1);
					const hO = new Float64Array(len + 1);
					const byFirst = Array.from({ length: 4 }, () => [0, 0]);
					for (const s of fam) {
						const lab = s.lab;
						const L = s.v.length;
						if (s.label) fin++;
						let ks = 0;
						while (ks < L && !lab[ks + 1]) ks++;
						if (ks < L) {
							const k = ks + 1;
							if (k <= 3) c3++;
							if (k <= 6) c6++;
							if (k <= 9) c9++;
							else later++;
							if (k === 1) {
								at1++;
								if (L > 0 && s.v[0] === s.i) at1cancel++;
							}
						} else never++;
						for (let k = 1; k <= L; k++) {
							oN[k]!++;
							if (lab[k]) oO[k]!++;
							if (!lab[k - 1]) {
								hN[k]!++;
								if (lab[k]) hO[k]!++;
							}
						}
						if (L > 0) {
							byFirst[s.v[0]!]![1]++;
							if (lab[1]) byFirst[s.v[0]!]![0]++;
						}
					}
					const ks = [...Array.from({ length: Math.min(12, len - 1) }, (_, j) => j + 1), ...[15, 18, 21, 24, 27, 30, 33, 35].filter((k) => k <= len - 1)];
					const pooled = (lo: number, hi: number): string => {
						let a = 0;
						let b = 0;
						for (let k = lo; k <= Math.min(hi, len - 1); k++) {
							a += oO[k]!;
							b += oN[k]!;
						}
						return b ? pct(a / b, 1) : 'n/a';
					};
					log(`   family ${name}: ${n} samples (${pct(n / T, 1)} of all); label 1 at k=|v|: ${pct(fin / n, 2)}`);
					log(
						`     first k with label 1, at k=|v|: within 3 ${pct(c3 / n, 1)}, within 6 ${pct(c6 / n, 1)}, within 9 ${pct(c9 / n, 1)}, ` +
							`only later ${pct(later / n, 1)}, never ${pct(never / n, 1)}; of the "${pct(at1 / n, 1)}" that turn on at k=1, ${pct(at1cancel / n, 1)} have v[0]=σᵢ`
					);
					log(
						`     label 1 at k=1 by the first letter j of v (open, |v|≥1): ${[1, 2, 3].map((j) => `j=${j}: ${byFirst[j]![1] ? pct(byFirst[j]![0]! / byFirst[j]![1], 1) : 'n/a'}`).join(', ')}`
					);
					log(`     share label(k)=1 among samples with |v|≥k, by k: ${ks.map((k) => `${k}:${oN[k] ? pct(oO[k]! / oN[k]!, 1) : '-'}`).join(' ')}`);
					log(`     hazard P(label(k)=1 | label(k−1)=0, |v|≥k), by k: ${ks.map((k) => `${k}:${hN[k] ? pct(hO[k]! / hN[k]!, 1) : '-'}`).join(' ')}`);
					log(`     pooled over (sample,k): k≤3 ${pooled(1, 3)}, k≤6 ${pooled(1, 6)}, k≤9 ${pooled(1, 9)}, k≥10 ${pooled(10, len - 1)}, all ${pooled(1, len - 1)}`);
				};
				profile(open, 'open (Δ ∤ u·∂σᵢ)');
				profile(noCancel, 'open and v[0]≠σᵢ (no immediate cancellation)');

				// 3. one hop
				for (const [name, fam] of [['all samples', samples], ['open', open], ['open, no immediate cancellation', noCancel]] as [string, Sample[]][]) {
					log(`3  keys on ${name} (${fam.length} samples), 8 letters each side:`);
					log(`     (i, first 8 of u, last 8 of v):          ${keyLine(keyStats(fam, 8, false))}`);
					log(`     (i, q, first 8 of u, last 8 of v):        ${keyLine(keyStats(fam, 8, true))}`);
				}
				for (const [name, fam] of [['all samples', samples], ['open', open]] as [string, Sample[]][]) {
					for (const withQ of [false, true]) {
						const line = [1, 2, 3, 4, 5, 6, 7, 8]
							.map((W) => {
								const k = keyStats(fam, W, withQ);
								return `W=${W}: ${pct(k.acc, 1)}/${pct(k.accHO, 1)}@${pct(k.cov, 0)}/${pct(k.inConf, 1)}`;
							})
							.join('  ');
						log(`3  window sweep on ${name}, key ${withQ ? '(i, q, u[:W], v[-W:])' : '(i, u[:W], v[-W:])'} — majority accuracy / held-out accuracy @ its coverage / samples in a conflicting key:`);
						log(`     ${line}`);
					}
				}
			}
			log(`\nlabels vs normalForm on every prefix of the first 200 samples per ℓ: ${bad} mismatches in ${checkN} checks; time ${((now() - t0) / 1000).toFixed(1)} s`);
			console.log(out.join('\n'));
			expect(bad + dec0BadAll).toBe(0);
		},
		120000
	);
});
