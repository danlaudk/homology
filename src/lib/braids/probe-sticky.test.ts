// Temporary probe [sticky]: S(w) ⊆ D_R(w), sticky random sources, t*, window
// lookup baselines, Δ facts. Not part of the engine; delete after use.
// Everything is counted, nothing is hand-computed.
//
//   PROBE_SMALL=1  shrinks the random datasets (smoke test only)
import { describe, expect, it } from 'vitest';
import { permWord } from './config';
import {
	canonicalWord,
	DELTA_WORD,
	descentsOf,
	GENS,
	OMEGA,
	ONE,
	rewriteClass,
	rightDescents,
	run,
	SIMPLES,
	step
} from './descent';

const TAG = '[sticky]';
const trace = (m: string): void => void process.stderr.write(`[sticky-trace] ${Date.now() % 100000} ${m}\n`);
const SMALL = process.env.PROBE_SMALL === '1';
const SEED = 20261207;
const LEN = 36;
const N_UNIFORM = SMALL ? 300 : 20000;
const N_STICKY = SMALL ? 300 : 4000;
const EPS = [0.3, 0.1, 0.03];
const QS = [0.5, 0.2];
const WS = [2, 4, 6, 8, 10];
const SHORT = 9; // exhaustive words up to this length
const TRAIN = 10; // training words up to this length
const TBINS: [number, number][] = [
	[1, 6],
	[7, 10],
	[11, 15],
	[16, 20],
	[21, 36]
];
const PATKS = [3, 4, 5, 6, 8, 10];
const ABS_LENS = [6, 12, 18, 24, 36];

const log = (label: string, msg: string): void => console.log(`${TAG} ${label} ${msg}`);
const pc = (a: number, b: number): string => (b === 0 ? `n/a (0/0)` : `${((100 * a) / b).toFixed(3)}% (${a}/${b})`);
const toWord = (s: string): number[] => Array.from(s, Number);
const setStr = (b: number): string => [1, 2, 3].filter((i) => (b & (1 << (i - 1))) !== 0).join('');
const bitsOf = (ds: number[]): number => (ds.includes(1) ? 1 : 0) | (ds.includes(2) ? 2 : 0) | (ds.includes(3) ? 4 : 0);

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

function uniformWords(n: number, len: number, r: () => number): string[] {
	const out: string[] = [];
	for (let k = 0; k < n; k++) {
		let s = '';
		for (let j = 0; j < len; j++) s += String(1 + Math.floor(r() * 3));
		out.push(s);
	}
	return out;
}

/** the sticky source: repeat with probability 1 − ε, otherwise switch */
function stickyWords(n: number, len: number, eps: number, q: number, r: () => number): string[] {
	const out: string[] = [];
	for (let k = 0; k < n; k++) {
		let s = String(1 + Math.floor(r() * 3));
		while (s.length < len) {
			const prev = s.charCodeAt(s.length - 1) - 48;
			let next = prev;
			if (r() < eps) {
				if (prev === 2) next = r() < 0.5 ? 1 : 3;
				else if (r() < q) next = 2;
				else next = prev === 1 ? 3 : 1;
			}
			s += String(next);
		}
		out.push(s);
	}
	return out;
}

function allWordsUpTo(len: number): string[] {
	let words: string[] = [''];
	const out: string[] = [];
	for (let k = 0; k <= len; k++) {
		out.push(...words);
		words = words.flatMap((w) => [w + '1', w + '2', w + '3']);
	}
	return out;
}

// ── the 24-state machine as integer tables, filled once from the engine ─────

const SID = new Map<string, number>();
SIMPLES.forEach((p, k) => SID.set(permWord(p), k));
const sid = (p: readonly number[]): number => {
	const k = SID.get(permWord(p));
	if (k === undefined) throw new Error(`not a simple braid: ${permWord(p)}`);
	return k;
};
const OMEGA_ID = sid(OMEGA);
const ONE_ID = sid(ONE);
/** the right descent set of each state, as bits: 1 → σ₁, 2 → σ₂, 4 → σ₃ */
const DBITS: number[] = SIMPLES.map((p) => bitsOf(descentsOf(p)));
/** NEXT[s][i]: the state after reading letter i (1..3) in state s */
const NEXT: number[][] = SIMPLES.map((p) => [0, ...GENS.map((i) => sid(step(p, i)))]);

/** S(w) as bits, read off the last occurrences */
function sBits(s: string): number {
	const last = [0, 0, 0, 0];
	for (let p = 1; p <= s.length; p++) last[s.charCodeAt(p - 1) - 48] = p;
	let b = 0;
	if (last[1] > last[2]) b |= 1;
	if (last[3] > last[2]) b |= 4;
	if (s.length > 0 && s.charCodeAt(s.length - 1) === 50) b |= 2;
	return b;
}

/** the state after a word, from the tables */
function stateOf(s: string): number {
	let st = ONE_ID;
	for (let p = 0; p < s.length; p++) st = NEXT[st][s.charCodeAt(p) - 48];
	return st;
}

// ── what is counted on every prefix of every word ───────────────────────────

interface Acc {
	n: number;
	absAtLen: number[];
	/** [k]: prefixes whose last k letters are all one letter */
	runSame: number[];
	/** [t]: prefixes with t* = t */
	tHist: number[];
	nonAbs: number;
	/** non-absorbed prefixes with D_R ≠ S */
	nonAbsDiff: number;
	bitOk: number;
	bitTot: number;
	/** [k]: D_R ≠ S and no braid pattern among the last PATKS[k] letters; last slot: whole prefix */
	diffNoPat: number[];
	twoEach: number;
	twoEachAbs: number;
	abs: number;
	absTwoEach: number;
}

function emptyAcc(): Acc {
	return {
		n: 0,
		absAtLen: new Array<number>(LEN + 1).fill(0),
		runSame: new Array<number>(LEN + 1).fill(0),
		tHist: new Array<number>(LEN + 1).fill(0),
		nonAbs: 0,
		nonAbsDiff: 0,
		bitOk: 0,
		bitTot: 0,
		diffNoPat: new Array<number>(PATKS.length + 1).fill(0),
		twoEach: 0,
		twoEachAbs: 0,
		abs: 0,
		absTwoEach: 0
	};
}

function scan(s: string, a: Acc): void {
	const n = s.length;
	// suf[p]: the machine state of the letters s[p..n)
	const suf = new Array<number>(n + 1);
	for (let p = n - 1; p >= 0; p--) {
		let x = ONE_ID;
		for (let j = p; j < n; j++) x = NEXT[x][s.charCodeAt(j) - 48];
		suf[p] = x;
	}
	let st = ONE_ID;
	let run = 0;
	let lastPatStart = -1; // where the latest braid pattern starts, 0-based
	const cnt = [0, 0, 0, 0];
	const last = [0, 0, 0, 0];
	for (let l = 1; l <= n; l++) {
		const c = s.charCodeAt(l - 1) - 48;
		st = NEXT[st][c];
		cnt[c]++;
		last[c] = l;
		run = l > 1 && s.charCodeAt(l - 2) === s.charCodeAt(l - 1) ? run + 1 : 1;
		if (l >= 3 && s.charCodeAt(l - 1) === s.charCodeAt(l - 3) && s.charCodeAt(l - 2) !== s.charCodeAt(l - 1)) lastPatStart = l - 3;
		// t*: the least t with state(last t letters) = state(prefix)
		let t = 0;
		while (suf[n - t] !== st) {
			t++;
			if (t > n) {
				trace(`NO SUFFIX REPRODUCES THE STATE: word ${s} prefix length ${l} state ${st} suf=${suf.join(',')} states=`);
				throw new Error('t* not found');
			}
		}
		const absorbed = st === OMEGA_ID;
		a.n++;
		a.absAtLen[l] += absorbed ? 1 : 0;
		a.runSame[run]++;
		a.tHist[t]++;
		const twoEach = cnt[1] >= 2 && cnt[2] >= 2 && cnt[3] >= 2;
		if (twoEach) a.twoEach++;
		if (absorbed) {
			a.abs++;
			if (twoEach) a.absTwoEach++;
			if (twoEach) a.twoEachAbs++;
		} else {
			a.nonAbs++;
			const sb = (last[1] > last[2] ? 1 : 0) | (last[3] > last[2] ? 4 : 0) | (c === 2 ? 2 : 0);
			const db = DBITS[st];
			for (const bit of [1, 2, 4]) {
				a.bitTot++;
				if ((db & bit) === (sb & bit)) a.bitOk++;
			}
			if (db !== sb) {
				a.nonAbsDiff++;
				const kmin = lastPatStart < 0 ? Infinity : l - lastPatStart;
				PATKS.forEach((k, idx) => {
					if (k < kmin) a.diffNoPat[idx]++;
				});
				if (lastPatStart < 0) a.diffNoPat[PATKS.length]++;
			}
		}
	}
}

// ── the datasets, built once ────────────────────────────────────────────────

interface Source {
	words: string[];
	acc: Acc;
}
interface Data {
	uniform: string[];
	uniformAcc: Acc;
	sticky: Map<string, Source>;
}
let CACHE: Data | null = null;

function datasets(): Data {
	if (CACHE) return CACHE;
	trace('datasets: uniform words')
	const uniform = uniformWords(N_UNIFORM, LEN, prng(SEED));
	trace(`datasets: uniform words done ${uniform.length} ${uniform[0]} ${uniform[1]}`)
	const uniformAcc = emptyAcc();
	let done = 0;
	for (const s of uniform) {
		scan(s, uniformAcc);
		if (++done % 50 === 0) trace(`uniform scanned ${done}`);
	}
	trace('datasets: uniform scanned');
	const sticky = new Map<string, Source>();
	let k = 1;
	for (const eps of EPS) {
		for (const q of QS) {
			trace(`datasets: sticky start ${eps}/${q}`)
			const words = stickyWords(N_STICKY, LEN, eps, q, prng(SEED + k++));
			trace(`datasets: sticky words done ${words.length} ${words[0]}`)
			const acc = emptyAcc();
			for (const s of words) scan(s, acc);
			trace('datasets: sticky scanned');
			sticky.set(`${eps}/${q}`, { words, acc });
		}
	}
	CACHE = { uniform, uniformAcc, sticky };
	return CACHE;
}

describe('probe sticky', () => {
	it(
		'[sticky] A: S(w) ⊆ D_R(w) on all words of length ≤ 9 and on uniform words of length 36',
		() => {
			const t0 = Date.now();
			trace('start');
			let tableBad = 0;
			let viol = 0;
			let checked = 0;
			const examples: string[] = [];
			for (const s of allWordsUpTo(SHORT)) {
				const x = toWord(s);
				const st = stateOf(s);
				const eng = run(x).at(-1)!;
				if (sid(eng) !== st || bitsOf(rightDescents(x)) !== DBITS[st]) tableBad++;
				const extra = sBits(s) & ~DBITS[st];
				if (extra !== 0) {
					viol++;
					if (examples.length < 10) examples.push(`${s} (S=${setStr(sBits(s))} D_R=${setStr(DBITS[st])})`);
				}
				checked++;
			}
			log('A words of length ≤ 9', `${checked} words (all prefixes, since the set is prefix-closed)`);
			log('A table-vs-engine mismatches (run / rightDescents) on those', `${tableBad}`);
			log('A violations of S ⊆ D_R, words ≤ 9', `${viol}`);
			examples.forEach((e) => log('A   example', e));
			trace('A exhaustive done')
			const { uniform } = datasets();
			trace('A datasets done')
			let violU = 0;
			let prefU = 0;
			let tableBadU = 0;
			const exU: string[] = [];
			for (const s of uniform) {
				let st = ONE_ID;
				const last = [0, 0, 0, 0];
				for (let l = 1; l <= LEN; l++) {
					const c = s.charCodeAt(l - 1) - 48;
					st = NEXT[st][c];
					last[c] = l;
					const sb = (last[1] > last[2] ? 1 : 0) | (last[3] > last[2] ? 4 : 0) | (c === 2 ? 2 : 0);
					const extra = sb & ~DBITS[st];
					if (extra !== 0) {
						violU++;
						if (exU.length < 10) {
							const pre = s.slice(0, l);
							exU.push(`${pre} (S=${setStr(sBits(pre))} D_R=${setStr(bitsOf(rightDescents(toWord(pre))))})`);
						}
					}
					prefU++;
				}
				if (sid(run(toWord(s)).at(-1)!) !== st || bitsOf(rightDescents(toWord(s))) !== DBITS[st]) tableBadU++;
			}
			log('A uniform words of length 36', `${uniform.length} words, ${prefU} prefixes`);
			log('A table-vs-engine mismatches on their last states', `${tableBadU}`);
			log('A violations of S ⊆ D_R, uniform, all prefixes', `${violU}`);
			exU.forEach((e) => log('A   example', e));
			log('A elapsed', `${Date.now() - t0} ms`);
			expect(tableBad).toBe(0);
			expect(viol).toBe(0);
			expect(violU).toBe(0);
		},
		900000
	);

	it(
		'[sticky] B: the six sticky sources',
		() => {
			const t0 = Date.now();
			trace('B datasets')
			const { sticky } = datasets();
			trace('B datasets done')
			for (const [name, src] of sticky) {
				const a = src.acc;
				const words = src.words.length;
				const L = (label: string, msg: string) => log(`B eps/q=${name} ${label}`, msg);
				// the source, as counted
				const cnt = [0, 0, 0, 0];
				let switches = 0;
				let steps = 0;
				for (const s of src.words) {
					for (let p = 0; p < s.length; p++) cnt[s.charCodeAt(p) - 48]++;
					for (let p = 1; p < s.length; p++) {
						steps++;
						if (s.charCodeAt(p) !== s.charCodeAt(p - 1)) switches++;
					}
				}
				const tot = cnt[1] + cnt[2] + cnt[3];
				L('source', `${words} words of length ${LEN}; letter shares 1:${(cnt[1] / tot).toFixed(4)} 2:${(cnt[2] / tot).toFixed(4)} 3:${(cnt[3] / tot).toFixed(4)}; switch rate ${(switches / steps).toFixed(4)}`);
				L('prefixes', `${a.n}`);
				for (const l of ABS_LENS) L(`B1 state is Delta at length ${l}`, pc(a.absAtLen[l], words));
				L('B2 last 8 letters all one letter', pc(a.runSame[8], a.n));
				L('B2 last 10 letters all one letter', pc(a.runSame[10], a.n));
				TBINS.forEach(([lo, hi]) => {
					let c = 0;
					for (let t = lo; t <= hi; t++) c += a.tHist[t];
					L(`B3 t* in ${lo}-${hi}`, pc(c, a.n));
				});
				L('B3 t* = 0', pc(a.tHist[0], a.n));
				L(
					'B3 t* fine histogram',
					a.tHist.map((c, t) => (c ? `t=${t}:${pc(c, a.n)}` : '')).filter(Boolean).join(' ')
				);
				L('B4 non-absorbed prefixes', pc(a.nonAbs, a.n));
				L('B4 D_R ≠ S among non-absorbed', pc(a.nonAbsDiff, a.nonAbs));
				PATKS.forEach((k, idx) => L(`B4   among those: no braid pattern in last ${k} letters`, pc(a.diffNoPat[idx], a.nonAbsDiff)));
				L('B4   among those: no braid pattern in the whole prefix', pc(a.diffNoPat[PATKS.length], a.nonAbsDiff));
				L('B5 exact accuracy of "predict S(w)", non-absorbed', pc(a.nonAbs - a.nonAbsDiff, a.nonAbs));
				L('B5 per-bit accuracy of "predict S(w)", non-absorbed', pc(a.bitOk, a.bitTot));
			}
			log('B elapsed', `${Date.now() - t0} ms`);
			expect(true).toBe(true);
		},
		900000
	);

	it(
		'[sticky] C: window lookup baselines L3(W), trained on all words of length ≤ 10',
		() => {
			const t0 = Date.now();
			// the label of every word of length ≤ TRAIN, by walking the tree of words
			const counts = WS.map(() => new Map<string, number[]>());
			let trainWords = 0;
			const walk = (s: string, st: number): void => {
				if (s.length > 0) {
					trainWords++;
					const lab = DBITS[st];
					WS.forEach((W, k) => {
						const key = s.slice(Math.max(0, s.length - W));
						let arr = counts[k].get(key);
						if (!arr) counts[k].set(key, (arr = [0, 0, 0, 0, 0, 0, 0, 0]));
						arr![lab]++;
					});
				}
				if (s.length === TRAIN) return;
				for (let i = 1; i <= 3; i++) walk(s + String(i), NEXT[st][i]);
			};
			walk('', ONE_ID);
			trace('C walk done')
			log('C training words of length 1..10', `${trainWords}`);
			const ties: number[] = [];
			const tables = counts.map((m) => {
				const out = new Map<string, number>();
				let tied = 0;
				for (const [key, arr] of m) {
					let best = -1;
					let bestN = -1;
					let tie = false;
					for (let b = 0; b < 8; b++) {
						if (arr[b] > bestN) {
							bestN = arr[b];
							best = b;
							tie = false;
						} else if (arr[b] === bestN && arr[b] > 0) tie = true;
					}
					if (tie) tied++;
					out.set(key, best);
				}
				ties.push(tied);
				return out;
			});
			WS.forEach((W, k) => log(`C table W=${W}`, `${tables[k].size} keys, ${ties[k]} with a tie for the majority`));
			trace('C tables done')
			const { uniform, sticky } = datasets();
			const sources: [string, string[]][] = [['uniform', uniform], ...[...sticky].map(([n, s]) => [`eps/q=${n}`, s.words] as [string, string[]])];
			for (const [name, words] of sources) {
				const L = (label: string, msg: string) => log(`C ${name} ${label}`, msg);
				const ok = WS.map(() => 0);
				const okAbs = WS.map(() => 0);
				const okNon = WS.map(() => 0);
				const unseen = WS.map(() => 0);
				let n = 0;
				let nAbs = 0;
				let nNon = 0;
				let allWrong = 0;
				let allWrongAbs = 0;
				let allWrongNon = 0;
				let nFull = 0;
				let fullWrong = 0;
				const okFull = WS.map(() => 0);
				for (const s of words) {
					let st = ONE_ID;
					for (let l = 1; l <= LEN; l++) {
						st = NEXT[st][s.charCodeAt(l - 1) - 48];
						const lab = DBITS[st];
						const absorbed = st === OMEGA_ID;
						let noneRight = true;
						WS.forEach((W, k) => {
							const pred = tables[k].get(s.slice(Math.max(0, l - W), l));
							if (pred === undefined) unseen[k]++;
							if (pred === lab) {
								ok[k]++;
								if (l === LEN) okFull[k]++;
								if (absorbed) okAbs[k]++;
								else okNon[k]++;
								noneRight = false;
							}
						});
						n++;
						if (l === LEN) {
							nFull++;
							if (noneRight) fullWrong++;
						}
						if (absorbed) {
							nAbs++;
							if (noneRight) allWrongAbs++;
						} else {
							nNon++;
							if (noneRight) allWrongNon++;
						}
						if (noneRight) allWrong++;
					}
				}
				L('prefixes', `${n} (absorbed ${nAbs}, non-absorbed ${nNon}); length-36 words ${nFull}`);
				WS.forEach((W, k) => {
					L(
						`L3 W=${W} accuracy`,
						`all prefixes ${pc(ok[k], n)}; absorbed ${pc(okAbs[k], nAbs)}; non-absorbed ${pc(okNon[k], nNon)}; length-36 words only ${pc(okFull[k], nFull)}; key never in training ${unseen[k]}`
					);
				});
				L(
					'all of W=2,4,6,8,10 wrong',
					`all prefixes ${pc(allWrong, n)}; absorbed ${pc(allWrongAbs, nAbs)}; non-absorbed ${pc(allWrongNon, nNon)}; length-36 words only ${pc(fullWrong, nFull)}`
				);
			}
			log('C elapsed', `${Date.now() - t0} ms`);
			expect(trainWords).toBe(88573);
		},
		900000
	);

	it(
		'[sticky] D: Δ facts',
		() => {
			const t0 = Date.now();
			const cls = rewriteClass(DELTA_WORD);
			const spellings = cls.words.map((w) => w.join(''));
			log('D1 spellings of Delta (rewriteClass, complete)', `${spellings.length} (${cls.complete})`);
			log('D1 list', spellings.join(' '));
			log('D1 distinct', `${new Set(spellings).size}`);
			let deltaState = 0;
			for (const w of cls.words) if (permWord(run(w).at(-1)!) === permWord(OMEGA)) deltaState++;
			log('D1 spellings whose machine state is Delta', `${deltaState} of ${spellings.length}`);
			trace('D1 done')
			// D2: state = Δ ⟺ some spelling of Δ is a subsequence
			const isSub = (text: string, pat: string): boolean => {
				let j = 0;
				for (let p = 0; p < text.length && j < pat.length; p++) if (text.charCodeAt(p) === pat.charCodeAt(j)) j++;
				return j === pat.length;
			};
			let a2b = 0;
			let b2a = 0;
			let words = 0;
			let engBad = 0;
			const exA: string[] = [];
			const exB: string[] = [];
			for (const s of allWordsUpTo(SHORT)) {
				words++;
				const st = stateOf(s);
				const absorbed = st === OMEGA_ID;
				if (absorbed !== (permWord(run(toWord(s)).at(-1)!) === permWord(OMEGA))) engBad++;
				const has = spellings.some((p) => isSub(s, p));
				if (absorbed && !has) {
					a2b++;
					if (exA.length < 10) exA.push(s);
				}
				if (!absorbed && has) {
					b2a++;
					if (exB.length < 10) exB.push(s);
				}
			}
			log('D2 words of length ≤ 9 (all prefixes)', `${words}; table-vs-engine disagreements on "is Δ" ${engBad}`);
			log('D2   state = Δ but NO spelling of Δ is a subsequence', `${a2b}`);
			exA.forEach((e) => log('D2     example', e));
			log('D2   a spelling of Δ IS a subsequence but state ≠ Δ', `${b2a}`);
			exB.forEach((e) => log('D2     example', e));
			trace('D2 exhaustive done')
			const { uniform } = datasets();
			let prefU = 0;
			let uA = 0;
			let uB = 0;
			const exUA: string[] = [];
			const exUB: string[] = [];
			for (const s of uniform) {
				const front = new Array<number>(spellings.length).fill(0);
				let st = ONE_ID;
				for (let l = 1; l <= LEN; l++) {
					const c = s.charCodeAt(l - 1);
					st = NEXT[st][c - 48];
					let has = false;
					for (let k = 0; k < spellings.length; k++) {
						if (front[k] < 6 && spellings[k].charCodeAt(front[k]) === c) front[k]++;
						if (front[k] === 6) has = true;
					}
					prefU++;
					const absorbed = st === OMEGA_ID;
					if (absorbed && !has) {
						uA++;
						if (exUA.length < 10) exUA.push(s.slice(0, l));
					}
					if (!absorbed && has) {
						uB++;
						if (exUB.length < 10) exUB.push(s.slice(0, l));
					}
				}
			}
			log('D2 uniform words of length 36, all prefixes', `${prefU}`);
			log('D2   state = Δ but NO spelling of Δ is a subsequence', `${uA}`);
			exUA.forEach((e) => log('D2     example', e));
			log('D2   a spelling of Δ IS a subsequence but state ≠ Δ', `${uB}`);
			exUB.forEach((e) => log('D2     example', e));
			// D3: the counting proxy
			const { uniformAcc, sticky } = datasets();
			const d3 = (name: string, a: Acc): void => {
				const L = (label: string, msg: string) => log(`D3 ${name} ${label}`, msg);
				L('prefixes', `${a.n}`);
				L('share with at least two of each letter', pc(a.twoEach, a.n));
				L('among those: state is Δ', pc(a.twoEachAbs, a.twoEach));
				L('among absorbed prefixes (count', `${a.abs}): share with at least two of each ${pc(a.absTwoEach, a.abs)}`);
			};
			d3('uniform length 36', uniformAcc);
			d3('sticky eps=0.1 q=0.5', sticky.get('0.1/0.5')!.acc);
			log('D elapsed', `${Date.now() - t0} ms`);
			expect(words).toBe(29524);
		},
		900000
	);

	it(
		'[sticky] E: one word',
		() => {
			const w = [1, 2, 3, 3, 3, 3, 1];
			const states = run(w);
			const final = states.at(-1)!;
			log('E word', `${w.join('')}`);
			log('E machine states after each letter', states.map((p) => permWord(p)).join(' '));
			log('E final state', permWord(final));
			log('E canonicalWord of the final state', canonicalWord(final).join(''));
			log('E D_R = rightDescents(w)', `[${rightDescents(w).join(',')}]`);
			log('E descentsOf(final state)', `[${descentsOf(final).join(',')}]`);
			log('E S(w)', `[${setStr(sBits(w.join('')))}]`);
			log('E is Δ', `${permWord(final) === permWord(OMEGA)}`);
			expect(rightDescents(w).join(',')).toBe(descentsOf(final).join(','));
		},
		600000
	);

	it(
		'[sticky] F: non-absorbed sticky prefixes with the last 10 letters equal and a bit decided further back',
		() => {
			const t0 = Date.now();
			trace('F datasets')
			const { sticky } = datasets();
			const src = sticky.get('0.1/0.5')!;
			let same10 = 0;
			let same10Abs = 0;
			const candidates: number[] = [];
			// the same without the condition on the last 10 letters
			let nonAbs = 0;
			let differ = 0;
			const general: number[] = [];
			src.words.forEach((s, wi) => {
				let run = 0;
				let st = ONE_ID;
				for (let l = 1; l <= LEN; l++) {
					st = NEXT[st][s.charCodeAt(l - 1) - 48];
					run = l > 1 && s.charCodeAt(l - 2) === s.charCodeAt(l - 1) ? run + 1 : 1;
					if (st === OMEGA_ID) continue;
					nonAbs++;
					if (l < 10) continue;
					const st10 = stateOf(s.slice(l - 10, l));
					const differ10 = DBITS[st] !== DBITS[st10];
					if (differ10) {
						differ++;
						general.push(wi * 100 + l);
					}
					if (run >= 10) {
						same10++;
						if (differ10) candidates.push(wi * 100 + l);
					}
				}
			});
			same10Abs = src.acc.runSame[10] - same10;
			log('F sticky eps=0.1 q=0.5, prefixes whose last 10 letters are all one letter', `${src.acc.runSame[10]}; of which absorbed ${same10Abs}, non-absorbed ${same10}`);
			log('F non-absorbed such prefixes where D_R differs from D_R of the last 10 letters alone', `${candidates.length}`);
			const r = prng(SEED + 77);
			const show = (id: number): void => {
				const wi = Math.floor(id / 100);
				const l = id % 100;
				const s = src.words[wi].slice(0, l);
				const last = [0, 0, 0, 0];
				for (let p = 1; p <= s.length; p++) last[s.charCodeAt(p - 1) - 48] = p;
				log('F   example', `${s}`);
				log('F     last occurrences (1-based; 0 = absent)', `1:${last[1]} 2:${last[2]} 3:${last[3]}`);
				log('F     D_R', `[${setStr(DBITS[stateOf(s)])}]`);
				log('F     S', `[${setStr(sBits(s))}]`);
				log('F     D_R of the last 10 letters alone', `[${setStr(DBITS[stateOf(s.slice(Math.max(0, l - 10), l))])}]`);
			};
			if (candidates.length > 0) {
				const pool = [...candidates];
				for (let k = 0; k < Math.min(10, pool.length); k++) {
					const j = k + Math.floor(r() * (pool.length - k));
					[pool[k], pool[j]] = [pool[j], pool[k]];
					show(pool[k]);
				}
			}
			log('F-extra (without the condition on the last 10 letters): non-absorbed prefixes', `${nonAbs}`);
			log('F-extra non-absorbed prefixes of length ≥ 10 where D_R differs from D_R of the last 10 letters alone', `${differ}`);
			if (general.length > 0) {
				const pool = [...general];
				for (let k = 0; k < Math.min(10, pool.length); k++) {
					const j = k + Math.floor(r() * (pool.length - k));
					[pool[k], pool[j]] = [pool[j], pool[k]];
					show(pool[k]);
				}
			}
			log('F elapsed', `${Date.now() - t0} ms`);
			expect(same10 + same10Abs).toBe(src.acc.runSame[10]);
		},
		900000
	);
});
