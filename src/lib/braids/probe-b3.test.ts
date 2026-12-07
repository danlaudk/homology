// Temporary probe for tag `b3`: the six-state suffix machine of B₃, and how much of a word's
// tail it remembers. Not part of the engine; delete after use. Everything below is counted
// and printed, nothing is hand-computed.
import { expect, it } from 'vitest';
import { compose, identity, inverse, permWord, transposition, type Perm } from './config';
import { braid as nfOf, inv as nfInv, isPositive, times as nfTimes, type Nf } from './garside';
import { OMEGA, SIMPLES, canonicalWord, step as step4 } from './descent';

const say = (s: string): void => console.log(s);
const pct = (num: number, den: number): string => (den === 0 ? 'n/a' : `${((100 * num) / den).toFixed(4)}%`);
const sci = (x: number): string => x.toPrecision(4);

/** mulberry32: a seeded generator, so every random number below can be reproduced */
const mulberry = (seed: number): (() => number) => {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
};
const SEED = 20261206;

type Item = { w: string; s: number };

it(
	'b3: the six-state suffix machine of B₃ and how much tail it remembers',
	() => {
		const bad: string[] = [];
		const clock = Date.now();
		const lap = (): string => `${((Date.now() - clock) / 1000).toFixed(1)}s`;

		// ── permutations of three strands ───────────────────────────────────────
		const T: Perm[] = [transposition(3, 1, 2), transposition(3, 2, 3)];
		const invCount = (p: Perm): number => {
			let n = 0;
			for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (p[i] > p[j]) n++;
			return n;
		};
		/** the permutation of a word read left to right: each crossing acts on the positions after the ones before it */
		const permOf = (w: readonly number[]): Perm => w.reduce((p, i) => compose(T[i - 1], p), identity(3) as Perm);
		const wordsUpTo = (maxLen: number, alphabet: readonly string[]): string[] => {
			const out: string[] = [''];
			let layer: string[] = [''];
			for (let k = 0; k < maxLen; k++) {
				layer = layer.flatMap((w) => alphabet.map((x) => w + x));
				out.push(...layer);
			}
			return out;
		};
		/** the simple braids, by permutation: a word is simple exactly when its length is the number of inversions */
		const byPerm = new Map<string, { perm: Perm; words: string[] }>();
		for (const w of wordsUpTo(3, ['1', '2'])) {
			const p = permOf([...w].map(Number));
			if (invCount(p) !== w.length) continue;
			const k = permWord(p);
			const e = byPerm.get(k);
			if (e) e.words.push(w);
			else byPerm.set(k, { perm: p, words: [w] });
		}
		const STATES = [...byPerm.values()].sort((a, b) => a.words[0].length - b.words[0].length || a.words[0].localeCompare(b.words[0]));
		if (STATES.length !== 6) bad.push(`simple braids of B₃: expected 6, found ${STATES.length}`);
		const invOf = STATES.map((s) => invCount(s.perm));
		const DELTA = STATES.findIndex((s) => invCount(s.perm) === 3);
		const NAME = STATES.map((s, k) => (k === 0 ? '1' : k === DELTA ? 'Δ' : [...s.words[0]].map((c) => `σ${c}`).join('')));
		const indexByPerm = new Map(STATES.map((s, k) => [permWord(s.perm), k] as const));
		const indexByWord = new Map(STATES.flatMap((s, k) => s.words.map((w) => [w, k] as const)));

		// ── the machine, built as in descent.ts ─────────────────────────────────
		// Reading σᵢ keeps the longest right divisor e of the state for which e·σᵢ is still
		// simple; Δ is absorbing.
		const dividesR = (d: number, s: number): boolean => invCount(compose(inverse(STATES[d].perm), STATES[s].perm)) === invOf[s] - invOf[d];
		let ties = 0;
		const MACHINE: number[][] = STATES.map((_, s) =>
			[0, 1].map((x) => {
				if (s === DELTA) return DELTA;
				let best = -1;
				for (let e = 0; e < STATES.length; e++) {
					if (!dividesR(e, s)) continue;
					const grown = compose(T[x], STATES[e].perm);
					if (invCount(grown) !== invOf[e] + 1) continue;
					const k = indexByPerm.get(permWord(grown))!;
					if (best < 0 || invOf[k] > invOf[best]) best = k;
					else if (k !== best) ties++;
				}
				return best;
			})
		);
		if (ties) bad.push(`machine: ${ties} ties for the longest e·σᵢ`);

		// ── spellings: BFS over 121 ↔ 212 ───────────────────────────────────────
		const rewrite = (w: string): string[] => {
			const out: string[] = [];
			for (let k = 0; k + 3 <= w.length; k++) {
				const t = w.slice(k, k + 3);
				if (t === '121') out.push(`${w.slice(0, k)}212${w.slice(k + 3)}`);
				else if (t === '212') out.push(`${w.slice(0, k)}121${w.slice(k + 3)}`);
			}
			return out;
		};
		const CLASS = new Map<string, string[]>();
		const spellings = (w: string): string[] => {
			const known = CLASS.get(w);
			if (known) return known;
			const seen = new Set<string>([w]);
			const list = [w];
			for (let k = 0; k < list.length; k++) for (const v of rewrite(list[k])) if (!seen.has(v)) {
				seen.add(v);
				list.push(v);
			}
			for (const v of list) CLASS.set(v, list);
			return list;
		};
		/** the longest simple word ending one of the spellings of w: its state, and whether two different ones tie */
		const SIMPLE_WORDS = STATES.flatMap((s) => s.words);
		const longestBySpellings = (w: string): { s: number; len: number; tie: boolean } => {
			let s = 0;
			let len = 0;
			let tie = false;
			for (const v of spellings(w)) {
				for (const d of SIMPLE_WORDS) {
					if (d.length < len || !v.endsWith(d)) continue;
					const k = indexByWord.get(d)!;
					if (d.length === len) {
						if (k !== s) tie = true;
					} else {
						s = k;
						len = d.length;
						tie = false;
					}
				}
			}
			return { s, len, tie };
		};
		/** the right descent set of a state: the letters with which its spellings end */
		const DESCENTS: number[][] = STATES.map((s) => [...new Set(s.words.filter((w) => w.length > 0).map((w) => +w.at(-1)!))].sort());
		const run = (w: string): number => {
			let s = 0;
			for (let k = 0; k < w.length; k++) s = MACHINE[s][w.charCodeAt(k) - 49];
			return s;
		};
		const finalState = (w: readonly number[]): number => {
			let s = 0;
			for (const x of w) s = MACHINE[s][x];
			return s;
		};

		// ── an independent oracle: garside.ts normal forms ──────────────────────
		// d is a right divisor of x exactly when x·d⁻¹ is positive.
		const garsideWord = (w: string): number[] => [...w].map((c) => +c - 1);
		const NF_OF_STATE: Nf[] = STATES.map((s) => nfOf(garsideWord(s.words[0])));
		let nfTies = 0;
		const byNormalForms = (w: string): number => {
			const x = nfOf(garsideWord(w));
			const divisors: number[] = [];
			for (let d = 0; d < STATES.length; d++) if (isPositive(nfTimes(x, nfInv(NF_OF_STATE[d])))) divisors.push(d);
			const top = Math.max(...divisors.map((d) => invOf[d]));
			const best = divisors.filter((d) => invOf[d] === top);
			if (best.length !== 1) nfTies++;
			return best[0];
		};

		// ── the machine, and checks of it ───────────────────────────────────────
		say('');
		say('=== THE MACHINE ===');
		say(`simple braids: ${STATES.length}; Δ is state ${DELTA}; letters 1 = σ₁, 2 = σ₂`);
		STATES.forEach((s, k) =>
			say(
				`  state ${k} ${NAME[k].padEnd(5)} perm ${permWord(s.perm)} simple spellings {${s.words.join(',')}} descents {${DESCENTS[k].join(',')}}  --1--> ${NAME[MACHINE[k][0]].padEnd(5)} --2--> ${NAME[MACHINE[k][1]]}`
			)
		);
		// (a) the 12 transitions against the definition by spellings
		let trBad = 0;
		for (let s = 0; s < STATES.length; s++) {
			if (s === DELTA) continue;
			for (let x = 0; x < 2; x++) {
				const r = longestBySpellings(STATES[s].words[0] + (x + 1));
				if (r.tie || r.s !== MACHINE[s][x]) trBad++;
			}
		}
		say(`(a) transitions of the machine vs "longest simple word ending a spelling of state·σᵢ": ${trBad} mismatches of 12`);
		if (trBad) bad.push(`transitions: ${trBad} mismatches`);
		// descents of the state's permutation, in the convention of descent.ts (a new crossing acts before the ones read), against the last letters of its spellings
		let pdBad = 0;
		STATES.forEach((s, k) => {
			const p = [...s.words[0]].reduce((q, c) => compose(q, T[+c - 1]), identity(3) as Perm);
			const d = [1, 2].filter((i) => p[i - 1] > p[i]);
			if (d.length !== DESCENTS[k].length || d.some((i) => !DESCENTS[k].includes(i))) pdBad++;
		});
		say(`(b) descents of the permutation (convention of descent.ts) vs last letters of the spellings, per state: ${pdBad} mismatches of 6`);
		if (pdBad) bad.push(`state descents: ${pdBad} mismatches`);

		// ── every word of length ≤ 14, with its state ───────────────────────────
		const MAXL = 14;
		const levels: string[][] = [['']];
		for (let L = 1; L <= MAXL; L++) levels.push(levels[L - 1].flatMap((w) => ['1', '2'].map((x) => w + x)));
		const stLv: Int8Array[] = [Int8Array.of(0)];
		const neverLv: Uint8Array[] = [Uint8Array.of(1)];
		for (let L = 1; L <= MAXL; L++) {
			const st = new Int8Array(levels[L].length);
			const never = new Uint8Array(levels[L].length);
			for (let j = 0; j < st.length; j++) {
				const s = MACHINE[stLv[L - 1][j >> 1]][j & 1];
				st[j] = s;
				never[j] = neverLv[L - 1][j >> 1] * (s === DELTA ? 0 : 1);
			}
			stLv.push(st);
			neverLv.push(never);
		}

		// (c) the machine against the definition, word by word
		say('');
		say(`=== (c) MACHINE vs DEFINITION, every word of length 1..${MAXL} (spellings by BFS over 121 ↔ 212) ===`);
		say('  length  words  braids  max spellings  descents wrong  state wrong  longest-tie  normal-form wrong');
		const vDesc = Array<number>(MAXL + 1).fill(0);
		const vState = Array<number>(MAXL + 1).fill(0);
		const vTie = Array<number>(MAXL + 1).fill(0);
		const vNf = Array<number>(MAXL + 1).fill(0);
		const classes = Array<number>(MAXL + 1).fill(0);
		const maxClass = Array<number>(MAXL + 1).fill(0);
		let levelBad = 0;
		const done = new Set<string>();
		for (let L = 1; L <= MAXL; L++) {
			for (let j = 0; j < levels[L].length; j++) {
				const w = levels[L][j];
				const s = stLv[L][j];
				if (run(w) !== s) levelBad++;
				const cls = spellings(w);
				if (!done.has(w)) {
					classes[L]++;
					for (const v of cls) done.add(v);
				}
				maxClass[L] = Math.max(maxClass[L], cls.length);
				const last = new Set<number>();
				for (const v of cls) last.add(v.charCodeAt(v.length - 1) - 48);
				if (last.size !== DESCENTS[s].length || [...last].some((i) => !DESCENTS[s].includes(i))) vDesc[L]++;
				const r = longestBySpellings(w);
				if (r.tie) vTie[L]++;
				if (r.s !== s) vState[L]++;
				if (byNormalForms(w) !== s) vNf[L]++;
			}
			say(
				`  ${String(L).padStart(6)}  ${String(levels[L].length).padStart(5)}  ${String(classes[L]).padStart(6)}  ${String(maxClass[L]).padStart(13)}  ${String(vDesc[L]).padStart(14)}  ${String(vState[L]).padStart(12)}  ${String(vTie[L]).padStart(11)}  ${String(vNf[L]).padStart(20)}`
			);
		}
		const sumTo = (a: number[], hi: number, lo = 1): number => a.slice(lo, hi + 1).reduce((x, y) => x + y, 0);
		/** the number of words of length lo..hi */
		const wordsTo = (hi: number, lo = 1): number => 2 ** (hi + 1) - 2 ** lo;
		say(`descents, lengths 1..10: ${sumTo(vDesc, 10)} mismatches in ${wordsTo(10)} words`);
		say(`state,     lengths 1..9:  ${sumTo(vState, 9)} mismatches in ${wordsTo(9)} words`);
		say(`state,     length 10:    ${vState[10]} mismatches in ${wordsTo(10, 10)} words`);
		say(`state,     lengths 1..${MAXL}: ${sumTo(vState, MAXL)} mismatches in ${wordsTo(MAXL)} words`);
		say(`descents,  lengths 1..${MAXL}: ${sumTo(vDesc, MAXL)} mismatches in ${wordsTo(MAXL)} words`);
		say(
			`longest simple suffix not unique: ${sumTo(vTie, MAXL)} words; oracle (garside.ts normal forms) disagreeing with the machine: ${sumTo(vNf, MAXL)} words, oracle ties ${nfTies}; level tables vs run(): ${levelBad}`
		);
		if (sumTo(vDesc, 10) || sumTo(vState, 10) || sumTo(vTie, MAXL) || sumTo(vNf, MAXL) || nfTies || levelBad) bad.push('machine verification');
		say(`[${lap()}]`);

		const ALL: Item[] = [{ w: '', s: 0 }];
		for (let L = 1; L <= MAXL; L++) for (let j = 0; j < levels[L].length; j++) ALL.push({ w: levels[L][j], s: stLv[L][j] });
		const NOND = ALL.filter((it) => it.s !== DELTA);
		/** the key of a word: its last W letters; a word shorter than W is padded on the left, so it is its own key */
		const keyOf = (w: string, W: number): string => (w.length >= W ? w.slice(w.length - W) : '^'.repeat(W - w.length) + w);
		const windowScan = (W: number, items: Item[]): { keys: number; clash: Map<string, [Item, Item]> } => {
			const first = new Map<string, Item>();
			const clash = new Map<string, [Item, Item]>();
			for (const it of items) {
				const key = keyOf(it.w, W);
				const f = first.get(key);
				if (!f) first.set(key, it);
				else if (f.s !== it.s && !clash.has(key)) clash.set(key, [f, it]);
			}
			return { keys: first.size, clash };
		};
		const show = (it: Item): string => `${it.w || '(empty word)'} → ${NAME[it.s]}`;

		// ── 1. window ───────────────────────────────────────────────────────────
		say('');
		say(
			`=== 1. WINDOW: is the state of a non-Δ word a function of its last W letters? All ${ALL.length} words of length 0..${MAXL}, ${NOND.length} of them non-Δ (the empty word included) ===`
		);
		say('  W  keys  conflicting keys  example');
		let minW = -1;
		for (let W = 1; W <= 8; W++) {
			const r = windowScan(W, NOND);
			if (r.clash.size === 0 && minW < 0) minW = W;
			say(`  ${W}  ${r.keys}  ${r.clash.size}`);
			for (const [key, [a, b]] of r.clash) say(`      key "${key}": ${show(a)}   vs   ${show(b)}`);
		}
		say(`smallest W with zero conflicting keys (W = 1..8, words of length ≤ ${MAXL}): ${minW}`);
		// the same for every length: propagate the reachable (key, state) pairs
		const windowAllLengths = (W: number) => {
			let cur = new Set<string>([`${'^'.repeat(W)}:0`]);
			const start = [...cur].sort().join('|');
			const seenAt = new Map<string, number>([[start, 0]]);
			const badAt: number[] = [];
			for (let L = 1; L <= 3000; L++) {
				const next = new Set<string>();
				for (const id of cur) {
					const key = id.slice(0, W);
					const s = +id.slice(W + 1);
					for (let x = 0; x < 2; x++) {
						const t = MACHINE[s][x];
						if (t === DELTA) continue;
						next.add(`${key.slice(1) + (x + 1)}:${t}`);
					}
				}
				cur = next;
				// a conflict: one key with two states
				const perKey = new Map<string, Set<number>>();
				for (const id of cur) {
					const key = id.slice(0, W);
					let set = perKey.get(key);
					if (!set) perKey.set(key, (set = new Set<number>()));
					set.add(+id.slice(W + 1));
				}
				if ([...perKey.values()].some((set) => set.size > 1)) badAt.push(L);
				const ser = [...cur].sort().join('|');
				const at = seenAt.get(ser);
				if (at !== undefined) return { badAt, entry: at, period: L - at, repeat: L, size: cur.size };
				seenAt.set(ser, L);
			}
			return { badAt, entry: -1, period: -1, repeat: -1, size: cur.size };
		};
		say('  the same for EVERY length: the set of (last W letters, state) pairs reached by non-Δ words, letter by letter, until it repeats');
		const allW: Record<number, ReturnType<typeof windowAllLengths>> = {};
		for (let W = 1; W <= 8; W++) {
			const r = windowAllLengths(W);
			allW[W] = r;
			say(
				`  W=${W}: lengths with a conflict before the first repeat: ${r.badAt.length}${r.badAt.length ? ` (first ${r.badAt[0]}, last ${r.badAt[r.badAt.length - 1]})` : ''}; the pair set at length ${r.repeat} equals the one at length ${r.entry} (period ${r.period}, ${r.size} pairs there), which settles every length`
			);
		}

		// ── 2. absorbed flag ────────────────────────────────────────────────────
		say('');
		say(`=== 2. ABSORBED FLAG (state is Δ): is it a function of the last W letters? All ${ALL.length} words of length 0..${MAXL} ===`);
		const ABS: Item[] = ALL.map((it) => ({ w: it.w, s: it.s === DELTA ? 1 : 0 }));
		say('  W  keys  conflicting keys');
		let minAbs = -1;
		const absScan: Record<number, ReturnType<typeof windowScan>> = {};
		for (let W = 1; W <= MAXL; W++) {
			const r = windowScan(W, ABS);
			absScan[W] = r;
			if (r.clash.size === 0 && minAbs < 0) minAbs = W;
			say(`  ${W}  ${r.keys}  ${r.clash.size}`);
		}
		say(`smallest W with zero conflicts among words of length ≤ ${MAXL}: ${minAbs}`);
		if (minAbs > 1) {
			const ex = absScan[minAbs - 1].clash.values().next().value as [Item, Item];
			const width = Math.max(ex[0].w.length, ex[1].w.length);
			const padded = [ex[0].w.padStart(width), ex[1].w.padStart(width)];
			const diff = Array.from({ length: width }, (_, i) => (padded[0][i] === padded[1][i] ? '.' : 'x')).join('');
			say(`example for W = ${minAbs - 1}, written one under the other (the last ${minAbs - 1} letters agree):`);
			say(`    ${padded[0]}  length ${ex[0].w.length}, ${ex[0].s ? 'absorbed' : 'not absorbed'}, final state ${NAME[run(ex[0].w)]}`);
			say(`    ${padded[1]}  length ${ex[1].w.length}, ${ex[1].s ? 'absorbed' : 'not absorbed'}, final state ${NAME[run(ex[1].w)]}`);
			say(`    ${diff}  letters that differ`);
		}
		// a full key is ambiguous exactly when it is itself a never-Δ word
		let keyBad = 0;
		let keyChecked = 0;
		say('  a full key u (a block of W letters) is ambiguous exactly when u, read as a word, never reaches Δ:');
		say('  W   keys u  of them never-Δ as words   conflicting');
		for (let W = 1; W <= MAXL - 3; W++) {
			let never = 0;
			for (const u of levels[W]) {
				keyChecked++;
				const nd = finalState([...u].map((c) => +c - 1)) !== DELTA;
				if (nd) never++;
				if (nd !== absScan[W].clash.has(u)) keyBad++;
			}
			say(`  ${String(W).padStart(2)}   ${String(2 ** W).padStart(4)}   ${String(never).padStart(27)}   ${String(absScan[W].clash.size).padStart(11)}`);
		}
		say(`  disagreements: ${keyBad} of ${keyChecked} keys`);
		if (keyBad) bad.push(`ambiguous keys vs never-Δ keys: ${keyBad}`);
		// every length: a word reaching each (key, state), until one key has both an absorbed and a non-Δ word
		const absorbedAllLengths = (W: number): { L: number; a: string; b: string } | null => {
			let cur = new Map<string, string>([[`${'^'.repeat(W)}:0`, '']]);
			for (let L = 1; L <= 80; L++) {
				const next = new Map<string, string>();
				for (const [id, w] of cur) {
					const key = id.slice(0, W);
					const s = +id.slice(W + 1);
					for (let x = 0; x < 2; x++) {
						const id2 = `${key.slice(1) + (x + 1)}:${MACHINE[s][x]}`;
						const w2 = w + (x + 1);
						const old = next.get(id2);
						if (old === undefined || w2 < old) next.set(id2, w2);
					}
				}
				cur = next;
				const byKey = new Map<string, Map<number, string>>();
				for (const [id, w] of cur) {
					const key = id.slice(0, W);
					let m = byKey.get(key);
					if (!m) byKey.set(key, (m = new Map<number, string>()));
					m.set(+id.slice(W + 1), w);
				}
				for (const m of byKey.values()) {
					const a = m.get(DELTA);
					const other = [...m].find(([s]) => s !== DELTA);
					if (a !== undefined && other) return { L, a, b: other[1] };
				}
			}
			return null;
		};
		say('  every length: the first length at which two words with the same last W letters differ in absorbed/not, with the pair');
		for (let W = 1; W <= minAbs; W++) {
			const r = absorbedAllLengths(W);
			say(r ? `  W=${String(W).padStart(2)}: length ${r.L}: ${r.a} (absorbed)  vs  ${r.b} (not absorbed)` : `  W=${W}: none up to length 80`);
		}
		say(`[${lap()}]`);

		// ── exact counts by dynamic programming over the five non-Δ states ─────
		const DPMAX = 240;
		/** ND[s][r]: words of length r that keep the machine out of Δ, starting from s */
		const ND: number[][] = STATES.map((_, s) => [s === DELTA ? 0 : 1]);
		for (let r = 1; r <= DPMAX; r++) for (let s = 0; s < STATES.length; s++) ND[s][r] = s === DELTA ? 0 : MACHINE[s].reduce((acc, t) => acc + ND[t][r - 1], 0);
		/** the number of never-Δ words of length L ending in each state */
		const distAt = (L: number): number[] => {
			let v = STATES.map((_, s) => (s === 0 ? 1 : 0));
			for (let r = 1; r <= L; r++) {
				const n = STATES.map(() => 0);
				// only the letters that stay out of Δ: these are the words that never reach Δ
				v.forEach((c, s) => MACHINE[s].forEach((t) => (t === DELTA ? 0 : (n[t] += c))));
				v = n;
			}
			return v;
		};
		let dpBad = 0;
		for (let L = 0; L <= MAXL; L++) {
			let n = 0;
			for (const f of neverLv[L]) n += f;
			if (n !== ND[0][L]) dpBad++;
			const d = distAt(L);
			for (let s = 0; s < 6; s++) {
				if (s === DELTA) continue;
				let c = 0;
				for (const t of stLv[L]) if (t === s) c++;
				if (c !== d[s]) dpBad++;
			}
		}
		if (dpBad) bad.push(`dynamic programming vs exhaustive: ${dpBad} disagreements`);

		// ── 3. absorption rate ──────────────────────────────────────────────────
		say('');
		say(
			`=== 3. ABSORPTION RATE: share of ALL words of length k whose state is Δ (exhaustive for k ≤ ${MAXL}; the exact counts further on come from counting words through the machine; counts by machine against exhaustive counts, lengths 0..${MAXL}: ${dpBad} disagreements) ===`
		);
		say('  k   words        state Δ      share Δ      never Δ');
		for (let k = 0; k <= MAXL; k++) {
			let d = 0;
			for (const t of stLv[k]) if (t === DELTA) d++;
			say(`  ${String(k).padStart(2)}   ${String(2 ** k).padStart(6)}   ${String(d).padStart(8)}   ${pct(d, 2 ** k).padStart(11)}   ${String(2 ** k - d).padStart(8)}`);
		}
		const PRE = [6, 12, 18, 24, 30, 36];
		say('  exact shares for the prefix lengths below: ' + PRE.map((k) => `k=${k}: ${pct(2 ** k - ND[0][k], 2 ** k)}`).join(';  '));
		let fibBad = 0;
		for (let k = 4; k <= 60; k++) if (ND[0][k] !== ND[0][k - 1] + ND[0][k - 2]) fibBad++;
		say(
			`  the numbers n(k) of never-Δ words obey n(k) = n(k−1) + n(k−2) for k = 4..60 (${fibBad} exceptions); n(k)/n(k−1) at k = ${[4, 8, 12, 24, 48, 96, 192, 240].join(', ')}: ${[4, 8, 12, 24, 48, 96, 192, 240].map((k) => (ND[0][k] / ND[0][k - 1]).toFixed(8)).join(', ')}; n(k)/2^k at k = 240: ${sci(ND[0][240] / 2 ** 240)}`
		);
		const rand = mulberry(SEED);
		/** the states after each letter of a uniform random word of length L */
		const randomStates = (L: number): number[] => {
			const out: number[] = [];
			let s = 0;
			for (let i = 0; i < L; i++) {
				s = MACHINE[s][(rand() * 2) | 0];
				out.push(s);
			}
			return out;
		};
		/** a uniform random word of length L: does every prefix stay out of Δ? */
		const randomNever = (L: number): boolean => {
			let s = 0;
			for (let i = 0; i < L; i++) {
				s = MACHINE[s][(rand() * 2) | 0];
				if (s === DELTA) return false;
			}
			return true;
		};
		const R3 = 2000;
		const hits = PRE.map(() => 0);
		for (let n = 0; n < R3; n++) {
			const ps = randomStates(36);
			PRE.forEach((p, k) => {
				if (ps[p - 1] === DELTA) hits[k]++;
			});
		}
		say(`  ${R3} uniform random words of length 36 (seed ${SEED}): share of prefixes with state Δ`);
		say('    prefix length: ' + PRE.map((p) => String(p).padStart(9)).join(''));
		say('    count Δ:       ' + hits.map((h) => String(h).padStart(9)).join(''));
		say('    share Δ:       ' + hits.map((h) => `${(100 * h / R3).toFixed(2)}%`.padStart(9)).join(''));
		say('    exact share:   ' + PRE.map((k) => `${(100 * (1 - ND[0][k] / 2 ** k)).toFixed(2)}%`.padStart(9)).join(''));

		// ── 4. label distribution ───────────────────────────────────────────────
		say('');
		say('=== 4. LABEL DISTRIBUTION among non-Δ words ===');
		const stateCounts = (ws: readonly number[][]): number[] => {
			const c = Array<number>(6).fill(0);
			for (const w of ws) c[finalState(w)]++;
			return c;
		};
		const shares = (c: number[]): number[] => {
			const t = c.reduce((x, y) => x + y, 0);
			return c.map((n) => n / t);
		};
		const maxDiff = (p: number[], q: number[]): number => Math.max(...p.map((x, k) => Math.abs(x - q[k])));
		const printDist = (title: string, c: number[]): void => {
			const t = c.reduce((x, y) => x + y, 0);
			say(`  ${title}: ${t} words`);
			say('    state:    ' + STATES.map((_, k) => (k === DELTA ? '' : `${NAME[k]} ${c[k]} (${pct(c[k], t)})`)).filter((x) => x).join(',  '));
			const ds = new Map<string, number>();
			STATES.forEach((_, k) => {
				if (k === DELTA) return;
				const key = `{${DESCENTS[k].join(',')}}`;
				ds.set(key, (ds.get(key) ?? 0) + c[k]);
			});
			say('    descents: ' + [...ds].map(([key, n]) => `${key} ${n} (${pct(n, t)})`).join(',  '));
		};
		printDist('all non-Δ words of length exactly 12', stateCounts(levels[12].filter((_, j) => stLv[12][j] !== DELTA).map(garsideWord)));
		// a uniform sampler for the non-Δ words of length L: each letter is chosen in proportion to the number of continuations
		let fallback = 0;
		const sampleNever = (L: number): number[] => {
			const w: number[] = [];
			let s = 0;
			for (let r = L; r > 0; r--) {
				let u = rand() * ND[s][r];
				let picked = -1;
				for (let x = 0; x < 2 && picked < 0; x++) {
					const t = MACHINE[s][x];
					if (t === DELTA) continue;
					u -= ND[t][r - 1];
					if (u < 0) picked = x;
				}
				if (picked < 0) {
					// rounding: take the last letter that stays out of Δ
					fallback++;
					picked = MACHINE[s][1] === DELTA ? 0 : 1;
				}
				s = MACHINE[s][picked];
				w.push(picked);
			}
			return w;
		};
		const sampleMany = (L: number, n: number): number[][] => {
			const out: number[][] = [];
			while (out.length < n) out.push(sampleNever(L));
			return out;
		};
		// the sampler against rejection sampling and against the exact distribution, at length 18
		const exact18 = shares(distAt(18));
		const A = shares(stateCounts(sampleMany(18, 20000)));
		const rej: number[][] = [];
		while (rej.length < 20000) {
			const w = Array.from({ length: 18 }, () => (rand() * 2) | 0);
			if (finalState(w) !== DELTA) rej.push(w);
		}
		const B = shares(stateCounts(rej));
		say('  sampler check at length 18 (shares of the 5 non-Δ states, 20000 words each):');
		say('    exact:            ' + exact18.map((x) => x.toFixed(4)).join('  '));
		say('    count-walk:       ' + A.map((x) => x.toFixed(4)).join('  '));
		say('    rejection:        ' + B.map((x) => x.toFixed(4)).join('  '));
		say(
			`    max |count-walk − exact| = ${maxDiff(A, exact18).toFixed(4)}, max |rejection − exact| = ${maxDiff(B, exact18).toFixed(4)}, max |count-walk − rejection| = ${maxDiff(A, B).toFixed(4)}`
		);
		const exact36 = shares(distAt(36));
		const S4 = sampleMany(36, 5000);
		const C = shares(stateCounts(S4));
		say('  a random sample of 5000 words of length exactly 36 restricted to non-Δ (uniform: each letter chosen in proportion to the exact number of non-Δ continuations)');
		printDist('sample, length 36', stateCounts(S4));
		say('    exact shares of the non-Δ states at length 36: ' + exact36.map((x, k) => (k === DELTA ? '' : `${NAME[k]} ${(100 * x).toFixed(3)}%`)).filter((x) => x).join(',  '));
		say(`    max |sample − exact| = ${maxDiff(C, exact36).toFixed(4)}`);
		if (fallback) bad.push(`sampler: ${fallback} fallbacks`);
		// the literal reading of the same request: draw uniform words of length 36 until 5000 are non-Δ
		const buf36 = new Array<number>(36).fill(0);
		const rej36: number[][] = [];
		let drawn = 0;
		while (rej36.length < 5000) {
			drawn++;
			let s = 0;
			for (let i = 0; i < 36; i++) {
				buf36[i] = (rand() * 2) | 0;
				s = MACHINE[s][buf36[i]];
			}
			if (s !== DELTA) rej36.push([...buf36]);
		}
		const D36 = shares(stateCounts(rej36));
		say(`  the same 5000 by rejection: ${drawn} uniform words of length 36 drawn to get 5000 non-Δ ones (share kept ${pct(5000, drawn)}, exact ${pct(ND[0][36], 2 ** 36)})`);
		printDist('rejection sample, length 36', stateCounts(rej36));
		say(`    max |rejection − exact| = ${maxDiff(D36, exact36).toFixed(4)}, max |rejection − count-walk| = ${maxDiff(D36, C).toFixed(4)}`);
		say(`[${lap()}]`);

		// ── 5. never reach Δ ────────────────────────────────────────────────────
		say('');
		say('=== 5. NEVER REACH Δ: the word and every prefix are non-Δ ===');
		let eqBad = 0;
		for (let L = 1; L <= MAXL; L++) for (let j = 0; j < levels[L].length; j++) if (neverLv[L][j] !== (stLv[L][j] !== DELTA ? 1 : 0)) eqBad++;
		say(`"never Δ" against "final state ≠ Δ", all words of length 1..${MAXL}: ${eqBad} disagreements (Δ is absorbing)`);
		const never12 = neverLv[12].reduce((a, b) => a + b, 0);
		say(`all words of length 12: ${never12} of ${2 ** 12} never reach Δ = ${pct(never12, 2 ** 12)}`);
		for (const L of [18, 24, 30, 36]) {
			const exact = ND[0][L] / 2 ** L;
			const row: string[] = [];
			for (const n of [5000, 200000]) {
				let c = 0;
				for (let i = 0; i < n; i++) if (randomNever(L)) c++;
				row.push(`${c} of ${n} = ${pct(c, n)}${n === 5000 ? '' : ' (supplementary, more samples)'}`);
			}
			say(
				`  length ${String(L).padStart(2)}: uniform random words: ${row.join(';  ')};  exact share ${sci(exact)}, i.e. ${sci(5000 * exact)} of 5000 expected`
			);
		}
		if (eqBad) bad.push(`never-Δ vs final state: ${eqBad}`);
		say(`[${lap()}]`);

		// ── bonus: the descent set against the last letter ─────────────────────
		let dlBad = 0;
		let dlN = 0;
		for (const it of NOND) {
			if (!it.w.length) continue;
			dlN++;
			if (DESCENTS[it.s].length !== 1 || DESCENTS[it.s][0] !== it.w.charCodeAt(it.w.length - 1) - 48) dlBad++;
		}
		const descClash1 = windowScan(
			1,
			NOND.filter((it) => it.w.length > 0).map((it) => ({ w: it.w, s: DESCENTS[it.s][0] }))
		).clash.size;
		say('');
		say(
			`=== BONUS: among non-Δ words the right descent set is {the last letter}: ${dlBad} exceptions in ${dlN} words of length 1..${MAXL}; with the descent set as label, W = 1 has ${descClash1} conflicting keys ===`
		);

		// ── 6. counterexamples on long random words ─────────────────────────────
		say('');
		say('=== 6. COUNTEREXAMPLES to "the state of a non-Δ word is determined by its last W letters" ===');
		const ex1 = windowScan(minW - 1, NOND).clash;
		say(
			`  W = ${minW - 1}: ${ex1.size} conflicting keys among the non-Δ words of length ≤ ${MAXL}, e.g. ` +
				[...ex1.values()].map(([a, b]) => `${show(a)} vs ${show(b)}`).join(';  ')
		);
		for (const L of [20, 50, 100]) {
			const items: Item[] = [];
			for (let i = 0; i < 200000; i++) {
				const w = Array.from({ length: L }, () => (rand() * 2) | 0);
				const s = finalState(w);
				if (s !== DELTA) items.push({ w: w.join(''), s });
			}
			say(
				`  uniform random words of length ${L}: ${items.length} non-Δ among 200000; conflicting keys for W = ${minW - 1}: ${windowScan(minW - 1, items).clash.size}, for W = ${minW}: ${windowScan(minW, items).clash.size}`
			);
		}
		// sampled uniformly among the non-Δ words of length L, into one buffer; only the last two letters are kept
		const buf = new Int8Array(240);
		for (const L of [36, 50, 100, 200]) {
			const items: Item[] = [];
			for (let n = 0; n < 200000; n++) {
				let s = 0;
				for (let r = L; r > 0; r--) {
					let u = rand() * ND[s][r];
					let picked = -1;
					for (let x = 0; x < 2 && picked < 0; x++) {
						const t = MACHINE[s][x];
						if (t === DELTA) continue;
						u -= ND[t][r - 1];
						if (u < 0) picked = x;
					}
					if (picked < 0) {
						fallback++;
						picked = MACHINE[s][1] === DELTA ? 0 : 1;
					}
					s = MACHINE[s][picked];
					buf[r - 1] = picked;
				}
				items.push({ w: `${buf[1] + 1}${buf[0] + 1}`, s });
			}
			say(
				`  200000 words sampled uniformly among the non-Δ words of length ${L}: conflicting keys for W = ${minW - 1}: ${windowScan(minW - 1, items).clash.size}, for W = ${minW}: ${windowScan(minW, items).clash.size}`
			);
		}
		if (fallback) bad.push(`sampler: ${fallback} fallbacks (long words)`);
		say(`  exhaustive, non-Δ words of length ≤ ${MAXL}: ${windowScan(minW, NOND).clash.size} counterexamples for W = ${minW}`);
		const r = allW[minW];
		const r1 = allW[minW - 1];
		say(
			`  every length, W = ${minW}: ${r.badAt.length} lengths with a conflict before the pair set repeated (it repeats with period ${r.period} from length ${r.entry} on);  W = ${minW - 1}: conflicts at ${r1.badAt.length} lengths before the repeat, from length ${r1.badAt[0]} to ${r1.badAt[r1.badAt.length - 1]}`
		);
		say(`[${lap()}]`);
		expect(bad).toEqual([]);
	},
	120000
);

it(
	'b4, for context: the machine of descent.ts and its window',
	() => {
		const bad: string[] = [];
		const clock = Date.now();
		const idx = new Map(SIMPLES.map((p, k) => [permWord(p), k] as const));
		const DELTA4 = idx.get(permWord(OMEGA))!;
		const ONE4 = idx.get(permWord(identity(4)))!;
		const name = (k: number): string => (k === ONE4 ? '1' : canonicalWord(SIMPLES[k]).map((i) => `σ${i}`).join(''));
		const state4 = (w: readonly number[]): number => w.reduce((s, i) => idx.get(permWord(step4(SIMPLES[s], i)))!, ONE4);
		const ones = (n: number): number[] => Array.from({ length: n }, () => 1);
		say('');
		say('=== B₄, for context (the machine of descent.ts) ===');
		let differ = 0;
		const parts: string[] = [];
		for (let k = 1; k <= 14; k++) {
			const a = state4([3, ...ones(k)]);
			const b = state4(ones(k));
			if (a !== b) differ++;
			if (k === 10 || k === 11) parts.push(`3·1^${k} → ${name(a)},  1^${k} → ${name(b)}`);
		}
		say(`σ₃σ₁ᵏ and σ₁ᵏ (the same last k letters), k = 1..14: different states for ${differ} of 14;  ${parts.join(';  ')}`);

		const MAX4 = 13;
		let prev = Int8Array.of(ONE4);
		const lvl: Int8Array[] = [prev];
		for (let L = 1; L <= MAX4; L++) {
			const cur = new Int8Array(3 ** L);
			for (let c = 0; c < cur.length; c++) cur[c] = idx.get(permWord(step4(SIMPLES[prev[(c / 3) | 0]], (c % 3) + 1)))!;
			lvl.push(cur);
			prev = cur;
		}
		/** the word of length L with code c (the first letter is the lowest base-3 digit; digit 0 is σ₁) */
		const decode = (code: number, L: number): string => {
			const out: string[] = [];
			for (let k = 0; k < L; k++) {
				out.push(String((code % 3) + 1));
				code = (code - (code % 3)) / 3;
			}
			return out.join('');
		};
		say(`non-Δ words of B₄ of length 1..${MAX4}: conflicting keys, i.e. the same last W letters but different states (a word shorter than W is its own key)`);
		say('  W  non-Δ words  keys  conflicting keys  one conflicting pair');
		for (let W = 1; W <= 10; W++) {
			const size = 2 * 3 ** W;
			const firstState = new Int32Array(size).fill(-1);
			const firstCode = new Int32Array(size);
			const firstLen = new Int32Array(size);
			const otherCode = new Int32Array(size);
			const otherLen = new Int32Array(size);
			let n = 0;
			let conflicts = 0;
			let example: string | null = null;
			for (let L = 1; L <= MAX4; L++)
				for (let c = 0; c < lvl[L].length; c++) {
					const s = lvl[L][c];
					if (s === DELTA4) continue;
					n++;
					const key = L >= W ? c % 3 ** W : 3 ** W + (3 ** L - 1) / 2 + c;
					if (firstState[key] === -1) {
						firstState[key] = s;
						firstCode[key] = c;
						firstLen[key] = L;
					} else if (firstState[key] !== s && otherLen[key] === 0) {
						otherCode[key] = c;
						otherLen[key] = L;
						conflicts++;
						if (example === null)
							example = `${decode(firstCode[key], firstLen[key])} → ${name(firstState[key])}  vs  ${decode(c, L)} → ${name(s)}  (key ${decode(L >= W ? c % 3 ** W : c, L >= W ? W : L)})`;
					}
				}
			let keys = 0;
			for (const v of firstState) if (v !== -1) keys++;
			say(`  ${String(W).padStart(2)}  ${String(n).padStart(11)}  ${String(keys).padStart(5)}  ${String(conflicts).padStart(15)}  ${example}`);
			if (conflicts === 0) bad.push(`B₄: W = ${W} had no conflicting key`);
		}
		say(`[${((Date.now() - clock) / 1000).toFixed(1)}s]`);
		expect(bad).toEqual([]);
	},
	120000
);
