import { beforeAll, describe, expect, it } from 'vitest';
import {
	canonicalWord,
	DELTA_WORD,
	descents,
	descentsOf,
	endings,
	inversions,
	isLeftGreedyPair,
	isSimpleWord,
	leftNormalForm,
	minimalClasses,
	neighbours,
	normalTeX,
	OMEGA,
	pair,
	permOf,
	permutohedron,
	rewriteClass,
	rightDescents,
	run,
	SIMPLES,
	SIMPLE_COUNTS,
	step,
	tellingWord,
	wordTeX,
	type PosWord
} from './descent';
import { permWord, type Perm, type Pt } from './config';

const s = (w: PosWord): string => w.join('');
const same = (a: Perm, b: Perm): boolean => permWord(a) === permWord(b);

// ── oracle A: the definition ──────────────────────────────────────────────

/** every positive word of at most `max` letters */
function allWords(max: number): PosWord[] {
	const out: PosWord[] = [[]];
	for (let k = 1; k <= max; k++) for (const w of [...out]) if (w.length === k - 1) for (const i of [1, 2, 3]) out.push([...w, i]);
	return out;
}

/** for every word: all the words the relations lead to. One shared list per braid. */
function byRelations(max: number): Map<string, PosWord[]> {
	const out = new Map<string, PosWord[]>();
	for (const w of allWords(max)) {
		if (out.has(s(w))) continue;
		const { words } = rewriteClass(w, 1e9);
		for (const v of words) out.set(s(v), words);
	}
	return out;
}

// ── oracle B: Artin's action on the free group ────────────────────────────

type Aut = Record<1 | 2 | 3 | 4, number[]>;
const unit: Aut = { 1: [1], 2: [2], 3: [3], 4: [4] };
const reduce = (w: number[]): number[] => {
	const o: number[] = [];
	for (const c of w) {
		if (o.length && o[o.length - 1] === -c) o.pop();
		else o.push(c);
	}
	return o;
};
const GEN: Aut[] = [undefined as unknown as Aut];
for (let i = 1; i <= 3; i++) {
	const a = { ...unit } as Aut;
	a[(i + 1) as 2] = [-(i + 1), i, i + 1];
	a[i as 3] = [i + 1];
	GEN.push(a);
}
/** the automorphism a ∘ b: first b, then a */
const after = (a: Aut, b: Aut): Aut => {
	const o = {} as Aut;
	for (let j = 1; j <= 4; j++) o[j as 1] = reduce(b[j as 1].flatMap((c) => (c > 0 ? a[c as 1] : a[-c as 1].map((x) => -x).reverse())));
	return o;
};
const key = (a: Aut): string => [1, 2, 3, 4].map((j) => a[j as 1].join(',')).join(';');

/** for every word: a key that two words share exactly when they name the same braid */
function byArtin(max: number): Map<string, string> {
	const out = new Map<string, string>([['', key(unit)]]);
	const auts = new Map<string, Aut>([['', unit]]);
	for (const w of allWords(max)) {
		if (!w.length) continue;
		const a = after(auts.get(s(w.slice(0, -1)))!, GEN[w.at(-1)!]);
		auts.set(s(w), a);
		out.set(s(w), key(a));
	}
	return out;
}

const NINE = 9;
let words: PosWord[];
let spelled: Map<string, PosWord[]>;
let artin: Map<string, string>;
beforeAll(() => {
	words = allWords(NINE);
	spelled = byRelations(NINE);
	artin = byArtin(NINE);
}, 60000);

/** remember a quantity by word, so that a spelling is never worked out twice */
const memo = <T>(f: (w: PosWord) => T): ((w: PosWord) => T) => {
	const seen = new Map<string, T>();
	return (w) => {
		const k = s(w);
		if (!seen.has(k)) seen.set(k, f(w));
		return seen.get(k)!;
	};
};
/** the right descent set straight from the definition: the last letters of all the spellings */
const defined = memo((w) => [1, 2, 3].filter((i) => spelled.get(s(w))!.some((v) => v.length > 0 && v.at(-1) === i)));
const finalState = memo((w) => permWord(run(w).at(-1)!));
const normalKey = memo((w) => {
	const x = leftNormalForm(w);
	return `${x.inf}:${x.factors.map(permWord).join(',')}`;
});

describe('the relations, checked a second way', () => {
	it('let a word reach exactly the words that Artin named the same braid', () => {
		let other = 0;
		for (const w of words) for (const v of spelled.get(s(w))!) if (artin.get(s(v)) !== artin.get(s(w))) other++;
		expect(other).toBe(0);
		// so the two kinds of search sort the words into the same number of braids
		expect(new Set(artin.values()).size).toBe(new Set(spelled.values()).size);
	}, 60000);
	it('never change the length of a word', () => {
		let other = 0;
		for (const w of words) for (const v of spelled.get(s(w))!) if (v.length !== w.length) other++;
		expect(other).toBe(0);
	});
});

describe('simple braids', () => {
	it('are exactly the words that can be finished off to Δ', () => {
		const delta = artin.get(s(DELTA_WORD));
		const six = allWords(6);
		let other = 0;
		for (const w of six) {
			const completes = six.some((y) => y.length === 6 - w.length && artin.get(s([...w, ...y])) === delta);
			if (completes !== isSimpleWord(w)) other++;
		}
		expect(other).toBe(0);
	});
	it('are 24, one for each permutation, with 1, 3, 5, 6, 5, 3, 1 of each length', () => {
		expect(SIMPLES).toHaveLength(24);
		expect(new Set(SIMPLES.map(permWord)).size).toBe(24);
		expect(SIMPLE_COUNTS).toEqual([1, 3, 5, 6, 5, 3, 1]);
		// each permutation is the permutation of simple words, and all of those name one braid
		const short = allWords(6).filter(isSimpleWord);
		expect(short.length).toBeGreaterThan(24);
		expect(new Set(short.map((w) => permWord(permOf(w)))).size).toBe(24);
		expect(new Set(short.map((w) => artin.get(s(w)))).size).toBe(24);
	});
	it('are given their alphabetically first shortest spelling', () => {
		const six = allWords(6);
		let other = 0;
		for (const p of SIMPLES) {
			const c = canonicalWord(p);
			const rivals = six.filter((w) => w.length === inversions(p) && same(permOf(w), p)).map(s).sort();
			if (!same(permOf(c), p) || s(c) !== rivals[0]) other++;
		}
		expect(other).toBe(0);
	});
	it('name Δ in the spelling of (G2), which has sixteen spellings', () => {
		expect(isSimpleWord(DELTA_WORD)).toBe(true);
		expect(permWord(permOf(DELTA_WORD))).toBe(permWord(OMEGA));
		expect(spelled.get(s(DELTA_WORD))).toHaveLength(16);
		expect(wordTeX([1, 2, 1])).toBe('\\sigma_{1}\\sigma_{2}\\sigma_{1}');
	});
});

describe('the right descent set', () => {
	it('of a simple braid is where its permutation falls', () => {
		let other = 0;
		for (const w of words) if (isSimpleWord(w) && descents(permOf(w)).join('') !== defined(w).join('')) other++;
		expect(other).toBe(0);
	});
	it('contains the last letter of every spelling, by the definition', () => {
		// a tautology for the oracle itself; it guards the oracle against later edits
		let other = 0;
		for (const w of words) for (const v of spelled.get(s(w))!) if (v.length > 0 && !defined(w).includes(v.at(-1)!)) other++;
		expect(other).toBe(0);
	});
	it('takes all eight values, and is empty for the empty word alone', () => {
		const seen = new Set(words.map((w) => defined(w).join('')));
		expect([...seen].sort()).toEqual(['', '1', '12', '123', '13', '2', '23', '3']);
		expect(words.filter((w) => defined(w).length === 0).map(s)).toEqual(['']);
	});
	it('splits the 24 states into 1, 3, 5, 3, 3, 3, 5 and 1', () => {
		const tally: Record<string, number> = {};
		for (const p of SIMPLES) {
			const d = descentsOf(p).join('');
			tally[d] = (tally[d] ?? 0) + 1;
		}
		expect(tally).toEqual({ '': 1, '1': 3, '2': 5, '3': 3, '12': 3, '13': 5, '23': 3, '123': 1 });
	});
});

describe('the reading machine', () => {
	it('agrees with the definition on every word up to nine letters', () => {
		let other = 0;
		for (const w of words) if (rightDescents(w).join('') !== defined(w).join('')) other++;
		expect(other).toBe(0);
	}, 60000);
	it('depends on the braid, not on the spelling', () => {
		let other = 0;
		for (const w of words) for (const v of spelled.get(s(w))!) if (finalState(v) !== finalState(w)) other++;
		expect(other).toBe(0);
	}, 60000);
	it('holds, after every word up to eight letters, the largest simple braid that is a suffix of it', () => {
		// by definition: the longest simple word that ends some spelling of the braid
		let other = 0;
		for (const w of words) {
			if (w.length > 8) continue;
			let hit: PosWord = [];
			for (const v of spelled.get(s(w))!) {
				// whole spelling first, then shorter suffixes: the first simple one is the longest
				for (let k = 0; v.length - k > hit.length; k++) {
					if (isSimpleWord(v.slice(k))) {
						hit = v.slice(k);
						break;
					}
				}
			}
			if (permWord(permOf(hit)) !== finalState(w)) other++;
		}
		expect(other).toBe(0);
	}, 60000);
	it('reaches fifteen states within three letters and all twenty-four within six', () => {
		const reach = (max: number): number => new Set(allWords(max).map((w) => finalState(w))).size;
		expect(reach(3)).toBe(15);
		expect(reach(6)).toBe(24);
	});
	it('cannot spare a state: no two states answer alike on every continuation of up to three letters', () => {
		expect(minimalClasses()).toHaveLength(24);
		let other = 0;
		for (const a of SIMPLES) for (const b of SIMPLES) if ((tellingWord(a, b) === null) !== same(a, b)) other++;
		expect(other).toBe(0);
	});
	it('keeps Δ once it has it, and climbs one letter at a time up the (G2) word of Δ', () => {
		for (const i of [1, 2, 3]) expect(same(step(OMEGA, i), OMEGA)).toBe(true);
		expect(run(DELTA_WORD).map((p) => inversions(p))).toEqual([0, 1, 2, 3, 4, 5, 6]);
		expect(descentsOf(OMEGA)).toEqual([1, 2, 3]);
	});
	it('does not just keep the longest simple suffix of the spelling', () => {
		// σ₁σ₂σ₁σ₂ can be spelled σ₁σ₁σ₂σ₁, so σ₁ is a descent, although the word ends σ₁σ₂
		expect(isSimpleWord([1, 2])).toBe(true);
		expect(rightDescents([1, 2, 1, 2])).toEqual([1, 2]);
		expect(s(canonicalWord(run([1, 2, 1, 2]).at(-1)!))).toBe('121');
	});
	it('updates as the page lists', () => {
		const name = (p: Perm): string => (same(p, OMEGA) ? 'Δ' : s(canonicalWord(p)));
		const moves: [PosWord, number, string][] = [
			[[1], 1, '1'],
			[[1, 2], 1, '121'],
			[[1, 2], 2, '2'],
			[[1, 2, 1], 2, '121'],
			[[1, 3, 2], 2, '2'],
			[[1, 2, 1, 3, 2], 1, 'Δ'],
			[[1, 2, 1, 3, 2], 2, '1232'],
			[[1, 2, 1, 3, 2], 3, '12132'],
			[[1, 2, 3, 2, 1], 1, '1213'],
			[[1, 2, 3, 2, 1], 2, 'Δ'],
			[[1, 2, 3, 2, 1], 3, '2321']
		];
		for (const [w, i, want] of moves) expect(name(step(run(w).at(-1)!, i))).toBe(want);
		// the word of Figure 11: up three letters, back to one, up again
		expect(run([1, 3, 2, 2, 1]).map(inversions)).toEqual([0, 1, 2, 3, 1, 2]);
	});
});

describe('the left greedy normal form', () => {
	/** (G6) carried out on the spellings: the longest simple prefix, again and again */
	const strip = (w: PosWord): string => {
		let rest = w;
		const fac: Perm[] = [];
		let inf = 0;
		while (rest.length) {
			let best: PosWord | null = null;
			for (const v of spelled.get(s(rest))!) {
				for (let k = Math.min(6, v.length); k > (best?.length ?? 0); k--) {
					if (isSimpleWord(v.slice(0, k))) {
						best = v.slice(0, k);
						rest = v.slice(k);
						break;
					}
				}
			}
			if (!best) throw new Error('no simple prefix');
			if (same(permOf(best), OMEGA)) inf++;
			else fac.push(permOf(best));
		}
		return `${inf}:${fac.map(permWord).join(',')}`;
	};
	it('is what (G6) prescribes, for every word up to eight letters', () => {
		const done = new Map<PosWord[], string>();
		let other = 0;
		for (const w of words) {
			if (w.length > 8) continue;
			const members = spelled.get(s(w))!;
			if (!done.has(members)) done.set(members, strip(w));
			if (normalKey(w) !== done.get(members)) other++;
		}
		expect(other).toBe(0);
	}, 60000);
	it('does not depend on the spelling', () => {
		let other = 0;
		for (const w of words) for (const v of spelled.get(s(w))!) if (normalKey(v) !== normalKey(w)) other++;
		expect(other).toBe(0);
	}, 60000);
	it('is made of proper simple braids, each pair in left greedy order, with as many letters as the word', () => {
		let other = 0;
		for (const w of words) {
			const { inf, factors } = leftNormalForm(w);
			if (inf < 0) other++;
			for (const f of factors) if (same(f, OMEGA) || inversions(f) === 0) other++;
			for (let k = 1; k < factors.length; k++) if (!isLeftGreedyPair(factors[k - 1], factors[k])) other++;
			// the letters of the word are the letters of the factors, and six for each Δ
			if (factors.reduce((t, f) => t + inversions(f), 0) + 6 * inf !== w.length) other++;
		}
		expect(other).toBe(0);
	}, 60000);
	it('multiplies two simple braids the same way', () => {
		const propers = SIMPLES.filter((p) => !same(p, OMEGA) && !same(p, [1, 2, 3, 4]));
		let other = 0;
		let checked = 0;
		for (const a of propers) for (const b of propers) {
			const w = [...canonicalWord(a), ...canonicalWord(b)];
			if (w.length > 9) continue;
			const r = pair(a, b);
			if (`${r.inf}:${r.factors.map(permWord).join(',')}` !== strip(w)) other++;
			checked++;
		}
		expect(checked).toBeGreaterThan(400);
		expect(other).toBe(0);
	});
});

describe('the words used as examples', () => {
	const cases: [PosWord, number[], string[]][] = [
		[[1, 2, 1], [1, 2], ['121', '212']],
		[[1, 3], [1, 3], ['13', '31']],
		[[1, 2, 3], [3], ['123']],
		[[1, 1, 2], [2], ['112']],
		[[1, 1, 2, 1], [1, 2], ['1121', '1212', '2122']],
		[[1, 3, 2, 2, 1], [1], ['13221', '31221']],
		[[1, 2, 1, 2, 3], [1, 3], ['11213', '11231', '12123', '21223']]
	];
	it('have the descent sets and the spellings the page says', () => {
		for (const [w, dr, spellings] of cases) {
			expect(rightDescents(w)).toEqual(dr);
			expect(defined(w)).toEqual(dr);
			expect(spelled.get(s(w))!.map(s).sort()).toEqual(spellings.sort());
		}
	});
	it('show that the last letter is always a descent, and not always the only one', () => {
		expect(rightDescents([1, 2, 1, 2, 3])).toEqual([1, 3]);
		expect(s(canonicalWord(run([1, 2, 1, 2, 3]).at(-1)!))).toBe('1213');
	});
	it('include Δ and Δσ₁, with thirty-five spellings', () => {
		expect(rightDescents(DELTA_WORD)).toEqual([1, 2, 3]);
		expect(rightDescents([...DELTA_WORD, 1])).toEqual([1, 2, 3]);
		// counted a second way, without the relations: among all 2187 words of seven letters,
		// the ones that Artin's automorphism calls the same braid
		const seven = words.filter((w) => w.length === 7);
		const ofDeltaSigma1 = seven.filter((w) => artin.get(s(w)) === artin.get(s([...DELTA_WORD, 1])));
		expect(ofDeltaSigma1).toHaveLength(35);
		expect(spelled.get(s([...DELTA_WORD, 1]))).toHaveLength(35);
	});
	it('show why inverses would need more states: σ₁ and σ₁σ₁ share one, and σ₁⁻¹ would part them', () => {
		expect(finalState([1, 1])).toBe(finalState([1]));
		// what each becomes: σ₁ keeps the descent σ₁, the empty word has none
		expect(rightDescents([1])).toEqual([1]);
		expect(rightDescents([])).toEqual([]);
	});
	it('name different braids that have the same length and the same permutation', () => {
		// σ₁², σ₂² and σ₃²: two letters each, and the identity permutation each
		const squares: PosWord[] = [
			[1, 1],
			[2, 2],
			[3, 3]
		];
		for (const w of squares) expect(permWord(permOf(w))).toBe('1234');
		expect(new Set(squares.map(normalKey)).size).toBe(3);
		// Artin's automorphism, which does not use the normal form, agrees
		expect(new Set(squares.map((w) => artin.get(s(w)))).size).toBe(3);
		expect(normalTeX(leftNormalForm([2, 2]))).toBe('\\sigma_{2}\\,|\\,\\sigma_{2}');
	});
	it('show that the permutation alone does not give the descent set', () => {
		// σ₁σ₂σ₁σ₂ and σ₂σ₁ have the permutation 3124
		expect(permWord(permOf([1, 2, 1, 2]))).toBe('3124');
		expect(permWord(permOf([2, 1]))).toBe('3124');
		expect(rightDescents([2, 1])).toEqual([1]);
		expect(rightDescents([1, 2, 1, 2])).toEqual([1, 2]);
	});
	it('show that the number of letters is not the state', () => {
		// σ₁σ₂σ₁ and σ₁σ₂σ₃ both hold three letters, and read σ₂ differently
		expect(inversions(run([1, 2, 1]).at(-1)!)).toBe(3);
		expect(inversions(run([1, 2, 3]).at(-1)!)).toBe(3);
		expect(s(canonicalWord(step(run([1, 2, 1]).at(-1)!, 2)))).toBe('121');
		expect(s(canonicalWord(step(run([1, 2, 3]).at(-1)!, 2)))).toBe('1232');
	});
	it('count what the page counts', () => {
		expect(words).toHaveLength(29524);
		// the braids these words name
		expect(new Set(artin.values()).size).toBe(3605);
		// the words that are simple: the spellings of the 24 simple braids, 1, 3, 6, 10, 14, 16 and 16 of each length
		const simple = words.filter(isSimpleWord);
		expect(simple).toHaveLength(66);
		for (let k = 0; k <= 6; k++) expect(simple.filter((w) => w.length === k)).toHaveLength([1, 3, 6, 10, 14, 16, 16][k]);
	});
	it('give every letter as a descent once Δ has been read', () => {
		// Δx = Lᵢσᵢx by (G3); checked for every x of at most three letters
		let other = 0;
		for (const x of words) {
			if (x.length > 3) continue;
			const w = [...DELTA_WORD, ...x];
			if (rightDescents(w).join('') !== '123' || defined(w).join('') !== '123') other++;
		}
		expect(other).toBe(0);
	});
	it('show how often the tempting rule fails: the longest simple suffix of the spelling', () => {
		// wrong on two words in five, among all nonempty words of at most nine letters
		let wrong = 0;
		for (const w of words) {
			if (!w.length) continue;
			let k = w.length;
			while (k > 0 && !isSimpleWord(w.slice(w.length - k))) k--;
			if (descents(permOf(w.slice(w.length - k))).join('') !== defined(w).join('')) wrong++;
		}
		expect(wrong).toBe(11822);
	});
});

describe('a picture of the 24 simple braids', () => {
	const layout = permutohedron();
	const at = (p: Perm): [number, number] => [layout.pos[permWord(p)][0], layout.pos[permWord(p)][1]];
	const turns = (a: [number, number], b: [number, number], c: [number, number]): number => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
	const cross = ([a, b]: [Perm, Perm], [c, d]: [Perm, Perm]): boolean => {
		const [p, q, r, t] = [at(a), at(b), at(c), at(d)];
		return turns(p, q, r) * turns(p, q, t) < 0 && turns(r, t, p) * turns(r, t, q) < 0;
	};
	it('has 36 edges, three at each vertex, and no two of them cross', () => {
		expect(layout.edges).toHaveLength(36);
		let other = 0;
		for (const p of SIMPLES) if (layout.edges.filter(([a, b]) => same(a, p) || same(b, p)).length !== 3) other++;
		for (let i = 0; i < layout.edges.length; i++) for (let j = i + 1; j < layout.edges.length; j++) if (cross(layout.edges[i], layout.edges[j])) other++;
		expect(other).toBe(0);
	});
	it('writes every label clear of the other vertices, the edges and the other labels', () => {
		const dist = (a: Pt, b: Pt): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
		const toEdge = (c: Pt, a: Perm, b: Perm): number => {
			const [u, v] = [at(a), at(b)];
			const t = Math.max(0, Math.min(1, ((c[0] - u[0]) * (v[0] - u[0]) + (c[1] - u[1]) * (v[1] - u[1])) / ((v[0] - u[0]) ** 2 + (v[1] - u[1]) ** 2 || 1)));
			return Math.hypot(c[0] - u[0] - t * (v[0] - u[0]), c[1] - u[1] - t * (v[1] - u[1]));
		};
		// measured when the drawing was made: 54 from the nearest other vertex, 14.5 from the nearest edge, 50 between labels
		let other = 0;
		for (const p of SIMPLES) {
			const c = layout.label[permWord(p)];
			for (const q of SIMPLES) {
				if (!same(p, q) && dist(c, at(q)) < 14) other++;
				if (!same(p, q) && dist(c, layout.label[permWord(q)]) < 30) other++;
			}
			for (const [a, b] of layout.edges) if (toEdge(c, a, b) < 12) other++;
		}
		expect(other).toBe(0);
	});
	it('draws the six braids with strand 4 in front as the small hexagon in the centre', () => {
		const centre = SIMPLES.filter((p) => p[0] === 4);
		const outer = SIMPLES.filter((p) => p[0] !== 4);
		expect(centre).toHaveLength(6);
		expect(Math.max(...centre.map((p) => Math.hypot(...at(p))))).toBeLessThan(Math.min(...outer.map((p) => Math.hypot(...at(p)))));
	});
});

describe('rewriting by the relations', () => {
	it('offers the commuting moves and the braid moves, and only those', () => {
		expect(neighbours([1, 3, 2]).map(s)).toEqual(['312']);
		expect(neighbours([1, 2, 1]).map(s)).toEqual(['212']);
		expect(neighbours([1, 1, 1])).toEqual([]);
		expect(neighbours([1, 2, 1, 2]).map(s).sort()).toEqual(['1121', '2122']);
	});
	it('stops at the cap and says so', () => {
		const full = rewriteClass([1, 2, 1, 3, 2, 1]);
		expect(full.complete).toBe(true);
		expect(full.words).toHaveLength(16);
		const capped = rewriteClass([1, 2, 1, 3, 2, 1], 5);
		expect(capped.complete).toBe(false);
		expect(capped.words).toHaveLength(5);
	});
	it('counts the spellings by their last letter', () => {
		const e = endings([[1, 2, 1], [2, 1, 2]]);
		expect(e.map((x) => x.count)).toEqual([1, 1, 0]);
		expect(e[0].example).toEqual([1, 2, 1]);
		expect(e[2].example).toBeNull();
	});
});
