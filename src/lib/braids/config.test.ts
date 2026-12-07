import { describe, expect, it } from 'vitest';
import {
	act,
	allPermutations,
	compose,
	cycleTeX,
	difference,
	dist,
	identity,
	inverse,
	minSeparation,
	orbit,
	permWord,
	sameSet,
	stabilizer,
	transposition,
	winding,
	type Conf,
	type Perm
} from './config';
import { baseConfiguration } from './motion';

// a configuration no orbit member can share by accident
const scattered: Conf = [
	[0.3, 1.1],
	[-1.4, 0.2],
	[0.9, -0.7],
	[-0.2, -1.3]
];

describe('permutations', () => {
	it('lists all n! of them, each a bijection', () => {
		//              n = 0  1  2  3  4   5
		const factorial = [1, 1, 2, 6, 24, 120];
		for (const n of [1, 2, 3, 4, 5]) {
			const all = allPermutations(n);
			expect(all).toHaveLength(factorial[n]);
			expect(new Set(all.map(permWord)).size).toBe(factorial[n]);
			for (const sigma of all) expect([...sigma].sort((a, b) => a - b)).toEqual(identity(n));
		}
		expect(allPermutations(3).map(permWord)).toEqual(['123', '132', '213', '231', '312', '321']);
	});

	it('σ ∘ σ⁻¹ = e, and composition agrees with applying one permutation after the other', () => {
		for (const sigma of allPermutations(4)) {
			expect(compose(sigma, inverse(sigma))).toEqual(identity(4));
			for (const tau of allPermutations(4)) expect(compose(sigma, tau)).toEqual(tau.map((k) => sigma[k - 1]));
		}
	});

	it('a transposition swaps two entries and nothing else', () => {
		expect(permWord(transposition(4, 1, 3))).toBe('3214');
	});
	it('are named by their cycles for the readouts, as the figure prints them', () => {
		expect(cycleTeX(identity(3))).toBe('e');
		expect(cycleTeX(transposition(3, 1, 2))).toBe('(1\\,2)');
		expect(cycleTeX(transposition(3, 1, 3))).toBe('(1\\,3)');
		expect(cycleTeX([2, 3, 1])).toBe('(1\\,2\\,3)');
		expect(cycleTeX([3, 1, 2])).toBe('(1\\,3\\,2)');
		expect(cycleTeX(transposition(5, 2, 5))).toBe('(2\\,5)');
		// the letters named are exactly the ones the permutation moves
		for (const sigma of allPermutations(4)) {
			const named = [...cycleTeX(sigma)].filter((c) => c >= '1' && c <= '9').length;
			expect(named).toBe(sigma.filter((k, i) => k !== i + 1).length);
		}
	});
});

describe('the symmetric group acts on ordered configurations', () => {
	const z = baseConfiguration(3);
	const S3 = allPermutations(3);

	it('by permuting the coordinates: the tuple for (1 2) has the first two entries exchanged', () => {
		const w = act(transposition(3, 1, 2), z);
		expect(w[0]).toEqual(z[1]);
		expect(w[1]).toEqual(z[0]);
		expect(w[2]).toEqual(z[2]);
		expect(act(identity(3), z)).toEqual(z);
	});

	it('as a left action: σ·(τ·z⃗) = (στ)·z⃗', () => {
		for (const sigma of S3)
			for (const tau of S3) {
				const twice = act(sigma, act(tau, z));
				const once = act(compose(sigma, tau), z);
				expect(twice).toEqual(once);
			}
	});

	it('freely on distinct points: nothing but the identity fixes a configuration, and the orbit has n! points', () => {
		for (const w of [z, scattered]) {
			expect(stabilizer(w).map(permWord)).toEqual([permWord(identity(w.length))]);
			expect(orbit(w)).toHaveLength(w.length === 3 ? 6 : 24);
		}
	});

	it('but not where two points coincide: (1 2) then fixes the tuple, and the orbit shrinks accordingly', () => {
		const [a, , c, d] = scattered;
		const collided: Conf = [a, a, c, d];
		expect(stabilizer(collided).map(permWord).sort()).toEqual(['1234', '2134']);
		expect(orbit(collided)).toHaveLength(12);
		// the same thing for the figure's three points
		const [p, q, r] = z;
		expect(orbit([p, p, r])).toHaveLength(3);
		expect(orbit([p, q, r])).toHaveLength(6);
	});

	it('and never moves the points: an orbit member is the same set of positions under other labels', () => {
		for (const w of orbit(scattered)) expect(sameSet(w.point, scattered)).toBe(true);
		// a set with one point moved is not the same set
		expect(sameSet(scattered, [...scattered.slice(0, 3), [0.5, -0.5]])).toBe(false);
	});
});

describe('distances and differences', () => {
	it('z₁ − z₂ is zero exactly when the two points coincide', () => {
		expect(difference([1, 2], [1, 2])).toEqual([0, 0]);
		expect(difference([1, 2], [-1, 5])).toEqual([2, -3]);
		expect(dist([0, 0], [3, 4])).toBe(5);
	});
	it('the smallest pairwise distance is what the figures keep an eye on', () => {
		expect(minSeparation([[0, 0], [1, 0], [0, 2]])).toBe(1);
		expect(minSeparation([[0, 0]])).toBe(Infinity);
		expect(minSeparation(baseConfiguration())).toBeGreaterThan(1.5);
	});
});

describe('winding of a path round a point', () => {
	const circle = (turns: number, n = 240, r = 1): [number, number][] =>
		Array.from({ length: n + 1 }, (_, k) => {
			const a = (2 * Math.PI * turns * k) / n;
			return [r * Math.cos(a), r * Math.sin(a)];
		});
	it('counts the full turns, with their sign', () => {
		expect(winding(circle(1), [0, 0])).toBeCloseTo(1, 9);
		expect(winding(circle(-1), [0, 0])).toBeCloseTo(-1, 9);
		expect(winding(circle(2.5), [0, 0])).toBeCloseTo(2.5, 9);
	});
	it('is fractional while the path is still open', () => {
		expect(winding(circle(1).slice(0, 121), [0, 0])).toBeCloseTo(0.5, 9);
		expect(winding(circle(1).slice(0, 61), [0, 0])).toBeCloseTo(0.25, 9);
	});
	it('is zero for a path that goes out and comes back, or stays on one side', () => {
		const out: Conf = [[2, 0], [3, 0.4], [2, 0]];
		expect(winding(out, [0, 0])).toBeCloseTo(0, 12);
		const side: Conf = [[1, -2], [1, 2], [3, 2], [3, -2], [1, -2]];
		expect(winding(side, [0, 0])).toBeCloseTo(0, 12);
	});
	it('is undefined when the path runs through the point', () => {
		expect(winding([[1, 0], [0, 0], [-1, 0]], [0, 0])).toBeNaN();
	});
	it('is independent of where the path starts on it', () => {
		const c = circle(1);
		const rotated = [...c.slice(90, 240), ...c.slice(0, 91)];
		expect(winding(rotated, [0, 0])).toBeCloseTo(1, 9);
	});
});

// what the figures rely on when they say a permutation is a swap of labels
const swaps: Record<string, Perm> = { '(1 2)': transposition(3, 1, 2), '(1 3)': transposition(3, 1, 3), '(2 3)': transposition(3, 2, 3) };
describe('the figure\u2019s ring of six relabellings', () => {
	it('walks round the orbit through single swaps, alternating (1 2) and (2 3)', () => {
		const ring = ['123', '213', '312', '321', '231', '132'];
		const of = (word: string) => {
			const found = allPermutations(3).find((s) => permWord(s) === word);
			if (!found) throw new Error(word);
			return found;
		};
		for (let k = 0; k < 6; k++) {
			const step = k % 2 === 0 ? swaps['(1 2)'] : swaps['(2 3)'];
			expect(permWord(compose(step, of(ring[k])))).toBe(ring[(k + 1) % 6]);
		}
		// the third swap joins opposite panels
		expect(permWord(compose(swaps['(1 3)'], of('123')))).toBe('321');
		expect(permWord(compose(swaps['(1 3)'], of('213')))).toBe('231');
		expect(permWord(compose(swaps['(1 3)'], of('312')))).toBe('132');
	});
});
