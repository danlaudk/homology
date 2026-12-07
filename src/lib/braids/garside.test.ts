import { describe, expect, it } from 'vitest';
import { braid, classBounds, conjugate, conjugateQ, conjugates, cycling, decycling, exponentSum, findConjugator, inf, inv, isPositive, key, letters, model, normalTeX, ONE, sup, superSummitOf, summitOf, times, toSummit, ultraSummit, type Nf } from './garside';
import { invert, letter } from './words';

const a = letter(0);
const b = letter(1);
const A = letter(0, false);
const B = letter(1, false);
const w = (...l: number[]) => braid(l);

/** a deterministic pseudo-random word in a⁺/− and b⁺/− */
function sample(seed: number, len: number): number[] {
	let x = (seed * 2654435761) >>> 0;
	return Array.from({ length: len }, () => {
		x = (x * 1103515245 + 12345) >>> 0;
		return [a, b, A, B][(x >>> 8) % 4];
	});
}
/** every braid a word of at most `reach` letters names, each with a shortest word */
function shortBraids(reach: number): { x: Nf; g: number[] }[] {
	const seen = new Map<string, number[]>([[key(ONE), []]]);
	let layer: number[][] = [[]];
	for (let d = 1; d <= reach; d++) {
		const next: number[][] = [];
		for (const t of layer)
			for (const l of [a, b, A, B]) {
				const word = [...t, l];
				const k = key(braid(word));
				if (seen.has(k)) continue;
				seen.set(k, word);
				next.push(word);
			}
		layer = next;
	}
	return [...seen].map(([k, g]) => ({ x: braid(g), g }));
}

describe('the normal form, against the matrix model', () => {
	const ALL: number[][] = [];
	(function grow(t: number[]) {
		if (t.length >= 6) return;
		for (const l of [a, b, A, B]) {
			ALL.push([...t, l]);
			grow([...t, l]);
		}
	})([]);
	it('spells every word of at most six letters back as the same braid (5460 words)', () => {
		expect(ALL.length).toBe(5460);
		for (const t of ALL) expect(model(letters(braid(t)))).toBe(model(t));
	});
	it('is canonical there: one spelling per braid', () => {
		const seen = new Map<string, string>();
		for (const t of ALL) {
			const m = model(t);
			const k = key(braid(t));
			if (seen.has(m)) expect(seen.get(m)).toBe(k);
			seen.set(m, k);
		}
		// the braids of B₃ a word of six letters or fewer reaches
		expect(seen.size).toBe(577);
	});

	it('spells the same braid as the word it comes from', () => {
		for (let seed = 1; seed <= 400; seed++) {
			const t = sample(seed, 9);
			expect(model(letters(braid(t)))).toBe(model(t));
			expect(exponentSum(braid(t))).toBe(t.filter((l) => l >= 0).length - t.filter((l) => l < 0).length);
		}
	});
	it('names a braid once: same braid in the model means same normal form', () => {
		const byModel = new Map<string, string>();
		for (let seed = 1; seed <= 400; seed++) {
			const t = sample(seed, 8);
			const m = model(t);
			const k = key(braid(t));
			if (byModel.has(m)) expect(byModel.get(m)).toBe(k);
			byModel.set(m, k);
		}
	});
	it('multiplies and inverts like the group', () => {
		for (let seed = 1; seed <= 150; seed++) {
			const t = sample(seed, 6);
			const u = sample(seed + 1000, 6);
			const x = braid(t);
			const y = braid(u);
			expect(model(letters(times(x, y)))).toBe(model([...t, ...u]));
			expect(model(letters(inv(x)))).toBe(model(invert(t)));
			expect(key(times(x, inv(x)))).toBe(key(ONE));
		}
	});
	it('spells the relation, and keeps apart what the relation keeps apart', () => {
		expect(key(w(a, b, a))).toBe(key(w(b, a, b)));
		expect(key(w(a, b))).not.toBe(key(w(b, a)));
		expect(normalTeX(w(a, b, a))).toBe('\\Delta');
	});
});

describe('infimum and supremum', () => {
	it('of the braids one can work out by hand', () => {
		const both = (x: Nf) => [inf(x), sup(x)];
		expect(both(ONE)).toEqual([0, 0]);
		expect(both(w(a))).toEqual([0, 1]);
		expect(both(w(a, b, a))).toEqual([1, 1]);
		expect(both(w(A, B, A))).toEqual([-1, -1]);
		expect(both(w(a, B))).toEqual([-1, 1]);
	});
	it('of a positive braid: no Δ in front, none missing', () => {
		// σ₁σ₂σ₁ is Δ, and σ₁σ₂ is not: the factors cannot be pushed further left
		expect(isPositive(w(a, b, a, a))).toBe(true);
		expect(inf(w(a, b, a, a))).toBe(1);
		expect(inf(w(a, b))).toBe(0);
		expect(isPositive(w(a, B))).toBe(false);
	});
	it('are exchanged by taking inverses: inf(x⁻¹) = −sup(x)', () => {
		for (let seed = 1; seed <= 100; seed++) {
			const x = braid(sample(seed, 7));
			expect(inf(inv(x)) + sup(x)).toBe(0);
			expect(sup(inv(x)) + inf(x)).toBe(0);
		}
	});
});

describe('cycling and decycling', () => {
	const short = shortBraids(5);
	it('are conjugations, found among the short ones', () => {
		for (let seed = 1; seed <= 40; seed++) {
			const x = braid(sample(seed, 7));
			if (!x.s.length) continue;
			for (const y of [cycling(x), decycling(x)]) {
				expect(short.some((o) => key(conjugate(x, o.g)) === key(y))).toBe(true);
			}
			expect(inf(cycling(x))).toBeGreaterThanOrEqual(inf(x));
			expect(sup(decycling(x))).toBeLessThanOrEqual(sup(x));
		}
	});
	it('climb to the infimum and supremum of the class, as a wide search sees them', () => {
		for (let seed = 1; seed <= 30; seed++) {
			const x = braid(sample(seed, 7));
			const s = toSummit(x);
			const wide = conjugates(x, 7);
			expect(inf(s)).toBe(Math.max(...wide.map((o) => inf(o.x))));
			expect(sup(s)).toBe(Math.min(...wide.map((o) => sup(o.x))));
		}
	});
});

describe('the summit sets', () => {
	it('of σ₁σ₂⁻¹: six braids at the top, four spelled shortest, one circuit of cycling', () => {
		const x = w(a, B);
		// the exponent sum is 0, and no conjugate is positive, so Inf cannot exceed −1
		expect(classBounds(x)).toEqual({ inf: -1, sup: 1 });
		expect(normalTeX(x)).toBe('\\Delta^{-1}b\\,\\,b\\,a');
		expect(ultraSummit(x).map(normalTeX).sort()).toEqual(['\\Delta^{-1}a\\,\\,a\\,b', '\\Delta^{-1}a\\,b\\,\\,b', '\\Delta^{-1}b\\,\\,b\\,a', '\\Delta^{-1}b\\,a\\,\\,a'].sort());
		expect(key(cycling(x))).not.toBe(key(x));
		expect(key([0, 1, 2, 3].reduce((y) => cycling(y), x))).toBe(key(x));
		// the summit set has two more, Δ⁻¹a³ and Δ⁻¹b³, with the larger supremum 2
		const found = conjugates(x, 6);
		expect(summitOf(found).length).toBe(6);
		expect(superSummitOf(found).length).toBe(4);
	});
	it('of the five braids shown in the landscape figure are the same at search widths 5, 6 and 7', () => {
		const shown = [[a, B], [a, b, b, B], [a, a, a, A, A, A, A], [a, a, b, A, A, B, B, b], [a, b, a, b, B]];
		for (const t of shown) {
			const x = braid(t);
			const at = (reach: number) => [summitOf, superSummitOf].map((f) => f(conjugates(x, reach)).map((o) => key(o.x)).sort().join(' ')).join(' | ');
			expect(at(6)).toBe(at(7));
			expect(at(5)).toBe(at(7));
		}
	});
	it('of Δ are Δ alone, and of 1 alone 1', () => {
		expect(ultraSummit(w(a, b, a)).map(normalTeX)).toEqual(['\\Delta']);
		expect(ultraSummit(ONE).map(normalTeX)).toEqual(['e']);
	});
	it('lie at the extreme infimum and supremum, and cycling stays inside', () => {
		for (let seed = 1; seed <= 40; seed++) {
			const x = braid(sample(seed, 8));
			const u = ultraSummit(x);
			const bounds = classBounds(x);
			for (const y of u) {
				expect([inf(y), sup(y)]).toEqual([bounds.inf, bounds.sup]);
				expect(u.map(key)).toContain(key(cycling(y)));
			}
		}
	});
	it('do not change when the search for conjugates is widened', () => {
		for (let seed = 1; seed <= 12; seed++) {
			const x = braid(sample(seed, 6));
			const at = (reach: number) => [summitOf, superSummitOf].map((f) => f(conjugates(x, reach)).map((o) => key(o.x)).sort().join(' '));
			expect(at(6)).toEqual(at(7));
		}
	});
});

describe('the conjugacy test', () => {
	it('says yes to conjugate braids, by conjugators longer than any search', () => {
		for (let seed = 1; seed <= 25; seed++) {
			const x = braid(sample(seed, 6));
			const g = sample(seed + 500, 16);
			const y = conjugate(x, g);
			expect(conjugateQ(x, y)).toBe(true);
			expect(conjugateQ(y, x)).toBe(true);
			const alpha = findConjugator(x, y, 7);
			if (alpha) expect(key(conjugate(x, alpha))).toBe(key(y));
		}
	});
	it('says no exactly when no word of 7 letters conjugates one to the other', () => {
		for (let seed = 1; seed <= 12; seed++) {
			const x = braid(sample(seed, 5));
			const y = braid(sample(seed + 40, 5));
			const brute = conjugates(x, 7).some((o) => key(o.x) === key(y));
			expect(conjugateQ(x, y)).toBe(brute);
		}
	});
	it('gives the answers the figure "Same braid? Conjugate?" shows for its seven pairs', () => {
		const pairs: [number[], number[], 'same' | 'conjugate' | 'e' | 'Inf'][] = [
			[[a, b, a], [b, a, b], 'same'],
			[[a, B, A], [a, A, a, B, A], 'same'],
			[[a, B], [B, a], 'conjugate'],
			[[a, B], [A, A, B, a, B, b, a, a], 'conjugate'],
			[[a, B], [a, b], 'e'],
			[[a, B], [a, a, B, B], 'Inf'],
			[[a, a, B, B], [a, a, b, A, A, B, B, b], 'conjugate']
		];
		for (const [u, v, answer] of pairs) {
			const x = braid(u);
			const y = braid(v);
			const same = key(x) === key(y);
			if (answer === 'same') {
				expect(same).toBe(true);
				continue;
			}
			expect(same).toBe(false);
			if (answer === 'conjugate') {
				expect(conjugateQ(x, y)).toBe(true);
				const alpha = findConjugator(x, y, 6)!;
				expect(key(conjugate(x, alpha))).toBe(key(y));
				continue;
			}
			expect(conjugateQ(x, y)).toBe(false);
			if (answer === 'e') expect(exponentSum(x)).not.toBe(exponentSum(y));
			else {
				expect(exponentSum(x)).toBe(exponentSum(y));
				expect(classBounds(x)).not.toEqual(classBounds(y));
			}
		}
	});
	it('hands back a conjugator when there is a short one, and none otherwise', () => {
		const x = w(a, B);
		const y = conjugate(x, [a, b]);
		expect(conjugateQ(x, y)).toBe(true);
		expect(key(conjugate(x, findConjugator(x, y, 6)!))).toBe(key(y));
		// a conjugate of x, however it is spelled: the conjugator is found, and it works
		const far = conjugate(conjugate(x, [a, b, b]), [A, a, B]);
		const beta = far;
		const found = findConjugator(x, beta, 6)!;
		expect(found).not.toBeNull();
		expect(key(conjugate(x, found))).toBe(key(beta));
		// b itself is not conjugate to x (another exponent sum)
		expect(findConjugator(x, w(b), 6)).toBeNull();
	});
});
