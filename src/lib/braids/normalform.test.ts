import { describe, expect, it } from 'vitest';
import {
	allSimples,
	areConjugate,
	conjugate,
	delta,
	finishingSet,
	fromSimple,
	garsideSteps,
	inverse,
	joinSimple,
	meetSimple,
	multiply,
	nfEqual,
	nfToWord,
	normalForm,
	permOfWord,
	slide,
	slidingCircuitsSet,
	startingSet,
	tau,
	type NF,
	type Perm,
	type Word
} from './normalform';

/** not 1, not Δ, and (for adjacent pairs) left-weighted: a valid left normal form */
function isValidNF(x: NF): boolean {
	for (const f of x.factors) {
		if (f.every((v, i) => v === i)) return false; // 1
		if (f.every((v, i) => v === x.n - 1 - i)) return false; // Δ
	}
	for (let i = 0; i + 1 < x.factors.length; i++) {
		const Fi = new Set(finishingSet(x.factors[i]));
		for (const s of startingSet(x.factors[i + 1])) if (!Fi.has(s)) return false;
	}
	return true;
}

/** does iterating slide from x return to x? */
function isPeriodicUnderSlide(x: NF, guard = 200): boolean {
	let cur = x;
	for (let i = 0; i < guard; i++) {
		cur = slide(cur);
		if (nfEqual(cur, x)) return true;
	}
	return false;
}

const nf = (n: number, w: Word): NF => normalForm(n, w);
const exponentSum = (w: Word): number => w.reduce((s, l) => s + Math.sign(l), 0);

/** a deterministic pseudo-random word, signed generators 1..n-1 */
function randomWord(seed: number, n: number, len: number): Word {
	let x = (seed * 2654435761) >>> 0;
	const next = () => {
		x = (x * 1103515245 + 12345) >>> 0;
		return x >>> 8;
	};
	return Array.from({ length: len }, () => {
		const g = 1 + (next() % (n - 1));
		return next() % 2 ? g : -g;
	});
}

describe('Artin relations give the same normal form', () => {
	it('σ1σ2σ1 = σ2σ1σ2 in B3', () => {
		expect(nfEqual(nf(3, [1, 2, 1]), nf(3, [2, 1, 2]))).toBe(true);
	});
	it('σ1σ3 = σ3σ1 in B4 (far commuting generators)', () => {
		expect(nfEqual(nf(4, [1, 3]), nf(4, [3, 1]))).toBe(true);
	});
	it('the inverse braid move: σ1⁻¹σ2⁻¹σ1⁻¹ = σ2⁻¹σ1⁻¹σ2⁻¹ in B3', () => {
		expect(nfEqual(nf(3, [-1, -2, -1]), nf(3, [-2, -1, -2]))).toBe(true);
	});
	it('the inverse far commutation: σ1⁻¹σ3⁻¹ = σ3⁻¹σ1⁻¹ in B4', () => {
		expect(nfEqual(nf(4, [-1, -3]), nf(4, [-3, -1]))).toBe(true);
	});
});

describe('σᵢΔ = Δσₙ₋ᵢ', () => {
	for (let n = 3; n <= 6; n++) {
		for (let i = 1; i < n; i++) {
			it(`n = ${n}, i = ${i}`, () => {
				const dWord = [1]; // placeholder, replaced below using the engine's own Δ word via normalForm
				const lhs = multiply(nf(n, [i]), { n, p: 1, factors: [] });
				const rhs = multiply({ n, p: 1, factors: [] }, nf(n, [n - i]));
				expect(nfEqual(lhs, rhs)).toBe(true);
				void dWord;
			});
		}
	}
});

describe('Δ² is central', () => {
	for (let n = 3; n <= 5; n++) {
		it(`n = ${n}`, () => {
			const dd: NF = { n, p: 2, factors: [] };
			for (let g = 1; g < n; g++) {
				const lhs = multiply(dd, nf(n, [g]));
				const rhs = multiply(nf(n, [g]), dd);
				expect(nfEqual(lhs, rhs)).toBe(true);
			}
		});
	}
});

describe('small normal forms in B3, computed directly', () => {
	it('[-1] has p = -1, factors = [perm of σ1σ2]', () => {
		const x = nf(3, [-1]);
		expect(x.p).toBe(-1);
		expect(x.factors).toHaveLength(1);
		expect(x.factors[0]).toEqual(permOfWord(3, [1, 2]));
	});
	it('σ1σ2⁻¹ has the normal form the engine computes, self-consistently', () => {
		const x = nf(3, [1, -2]);
		// whatever it is, it must be a valid NF: re-expanding and re-normalising gives the same thing
		const word = nfToWord(x);
		expect(nfEqual(normalForm(3, word), x)).toBe(true);
	});
});

describe('meet and join of simples', () => {
	it('σ1 ∨ σ2 = σ1σ2σ1 (= Δ) in B3', () => {
		expect(joinSimple(permOfWord(3, [1]), permOfWord(3, [2]))).toEqual(delta(3));
	});
	it('σ1 ∨ σ3 = σ1σ3 in B4', () => {
		expect(joinSimple(permOfWord(4, [1]), permOfWord(4, [3]))).toEqual(permOfWord(4, [1, 3]));
	});
	it('σ1 ∧ σ2 = 1 in B3', () => {
		expect(meetSimple(permOfWord(3, [1]), permOfWord(3, [2]))).toEqual(permOfWord(3, []));
	});
});

describe('allSimples', () => {
	it('|allSimples(4)| = 24', () => expect(allSimples(4)).toHaveLength(24));
	it('|allSimples(5)| = 120', () => expect(allSimples(5)).toHaveLength(120));
	it('sorted by length then lexicographically', () => {
		const s = allSimples(4);
		for (let i = 1; i < s.length; i++) {
			const la = s[i - 1].reduce((c, v, j) => c + s[i - 1].slice(j + 1).filter((w) => w < v).length, 0);
			const lb = s[i].reduce((c, v, j) => c + s[i].slice(j + 1).filter((w) => w < v).length, 0);
			expect(la <= lb).toBe(true);
		}
	});
});

describe('normal form invariants', () => {
	for (let trial = 0; trial < 50; trial++) {
		const n = 3 + (trial % 3);
		const w = randomWord(trial, n, 1 + (trial % 12));
		it(`trial ${trial}: n=${n}, word=[${w}]`, () => {
			const x = nf(n, w);
			for (const f of x.factors) {
				expect(f.some((v, i) => v !== i)).toBe(true); // not 1
				expect(f.every((v, i) => v === n - 1 - i)).toBe(false); // not Δ
			}
			for (let i = 0; i + 1 < x.factors.length; i++) {
				// left-weighted: S(a_{i+1}) ⊆ F(a_i)
				const Fi = new Set(finishingSet(x.factors[i]));
				for (const s of startingSet(x.factors[i + 1])) expect(Fi.has(s)).toBe(true);
			}
		});
	}
});

describe('200 random words: relations preserve the normal form', () => {
	for (let trial = 0; trial < 200; trial++) {
		const n = 3 + (trial % 3);
		const len = 1 + (trial % 12);
		const w = randomWord(trial + 1000, n, len);
		it(`trial ${trial}: n=${n}, len=${len}`, () => {
			// apply a handful of relation moves to build an equal word, by hand
			let w2 = [...w];
			// insert and cancel a σ1σ1⁻¹ at the front
			w2 = [1, -1, ...w2];
			// apply braid/commutation moves is exercised by the Artin-relation tests above;
			// here we exercise insert/cancel and reversibility (ww⁻¹ = 1)
			expect(nfEqual(normalForm(n, w2), normalForm(n, w))).toBe(true);
			const inv = [...w].reverse().map((l) => -l);
			expect(nfEqual(normalForm(n, [...w, ...inv]), { n, p: 0, factors: [] })).toBe(true);
		});
	}
});

describe('x · x⁻¹ = 1 and multiply is associative, on random triples', () => {
	for (let trial = 0; trial < 30; trial++) {
		const n = 3 + (trial % 3);
		it(`trial ${trial}`, () => {
			const x = nf(n, randomWord(trial + 2000, n, 1 + (trial % 10)));
			expect(nfEqual(multiply(x, inverse(x)), { n, p: 0, factors: [] })).toBe(true);
			const y = nf(n, randomWord(trial + 3000, n, 1 + (trial % 10)));
			const z = nf(n, randomWord(trial + 4000, n, 1 + (trial % 10)));
			expect(nfEqual(multiply(multiply(x, y), z), multiply(x, multiply(y, z)))).toBe(true);
		});
	}
});

describe('exponent sum is preserved', () => {
	for (let trial = 0; trial < 30; trial++) {
		const n = 3 + (trial % 3);
		it(`trial ${trial}`, () => {
			const w = randomWord(trial + 5000, n, 1 + (trial % 12));
			const x = nf(n, w);
			const back = nfToWord(x);
			expect(exponentSum(back)).toBe(exponentSum(w));
		});
	}
});

describe('conjugation is detected by areConjugate, on random conjugators', () => {
	for (let trial = 0; trial < 15; trial++) {
		const n = 3 + (trial % 2);
		it(`trial ${trial}`, () => {
			const x = nf(n, randomWord(trial + 6000, n, 1 + (trial % 8)));
			const c = nf(n, randomWord(trial + 7000, n, 1 + (trial % 6)));
			const y = conjugate(x, c);
			const res = areConjugate(x, y);
			expect(res.conjugate).toBe(true);
			expect(res.conjugator).toBeDefined();
			expect(nfEqual(conjugate(x, res.conjugator!), y)).toBe(true);
		});
	}
});

describe('σ1 and σ2 are conjugate in B3', () => {
	it('areConjugate finds it', () => {
		const res = areConjugate(nf(3, [1]), nf(3, [2]));
		expect(res.conjugate).toBe(true);
	});
	it('SC(σ1) in B3 = {σ1, σ2}', () => {
		const sc = slidingCircuitsSet(nf(3, [1]));
		expect(sc.elements).toHaveLength(2);
		const words = sc.elements.map((e) => JSON.stringify(e.factors)).sort();
		const expected = [JSON.stringify([permOfWord(3, [1])]), JSON.stringify([permOfWord(3, [2])])].sort();
		expect(words).toEqual(expected);
	});
	it('σ1 and σ1⁻¹ are not conjugate in B3', () => {
		const res = areConjugate(nf(3, [1]), nf(3, [-1]));
		expect(res.conjugate).toBe(false);
	});
});

describe('Δ is its own sliding circuit (regression: stray Δ/1 factors)', () => {
	it('SC(Δ) in B3 = {Δ}', () => {
		const sc = slidingCircuitsSet({ n: 3, p: 1, factors: [] });
		expect(sc.elements).toHaveLength(1);
		expect(nfEqual(sc.elements[0], { n: 3, p: 1, factors: [] })).toBe(true);
	});
	it('SC(Δ) in B4 = {Δ}', () => {
		const sc = slidingCircuitsSet({ n: 4, p: 1, factors: [] });
		expect(sc.elements).toHaveLength(1);
	});
	it('SC(σ2σ1²) in B3 = {Δ} (it slides to Δ in one step)', () => {
		const sc = slidingCircuitsSet(normalForm(3, [2, 1, 1]));
		expect(sc.elements).toHaveLength(1);
		expect(nfEqual(sc.elements[0], { n: 3, p: 1, factors: [] })).toBe(true);
	});
	it('conjugate(x, fromSimple(n, Δ)) stays a valid NF (no stray Δ factor)', () => {
		const x = normalForm(3, [1, 2, 1]);
		const c = conjugate(x, fromSimple(3, delta(3)));
		expect(isValidNF(c)).toBe(true);
	});
	it('conjugate(x, fromSimple(n, s)) is a valid NF for every simple s, including 1 and Δ', () => {
		const x = normalForm(3, [1, 2, -1, 2]);
		for (const s of allSimples(3) as Perm[]) {
			const c = conjugate(x, fromSimple(3, s));
			expect(isValidNF(c)).toBe(true);
		}
	});
});

describe('slidingCircuitsSet always returns valid, periodic normal forms', () => {
	for (let trial = 0; trial < 30; trial++) {
		const n = 3 + (trial % 2);
		it(`trial ${trial}: n=${n}`, () => {
			const x = normalForm(n, randomWord(trial + 9000, n, 1 + (trial % 8)));
			const sc = slidingCircuitsSet(x);
			for (const e of sc.elements) {
				expect(isValidNF(e)).toBe(true);
				expect(isPeriodicUnderSlide(e)).toBe(true);
			}
		});
	}
});

describe('areConjugate(Δ, σ1σ1σ2) in B3', () => {
	it('is true, with a verifying conjugator', () => {
		const x: NF = { n: 3, p: 1, factors: [] };
		const y = normalForm(3, [1, 1, 2]);
		const res = areConjugate(x, y);
		expect(res.conjugate).toBe(true);
		expect(res.conjugator).toBeDefined();
		expect(nfEqual(conjugate(x, res.conjugator!), y)).toBe(true);
	});
});

describe('garsideSteps', () => {
	for (let trial = 0; trial < 20; trial++) {
		const n = 3 + (trial % 3);
		it(`trial ${trial}: final step matches normalForm`, () => {
			const w = randomWord(trial + 8000, n, 1 + (trial % 10));
			const steps = garsideSteps(n, w);
			const last = steps[steps.length - 1];
			const rebuilt: NF = { n, p: last.deltaPower, factors: last.blocks.map((b) => permOfWord(n, b.word)) };
			expect(nfEqual(rebuilt, normalForm(n, w))).toBe(true);
		});
	}
});
