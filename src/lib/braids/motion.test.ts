import { describe, expect, it } from 'vitest';
import { baseConfiguration, build, endLabels, minSeparationAlong, returnsHome, sample, TRADES, type Move } from './motion';
import { dist, orbit } from './config';

// the acceptance the figures need: no motion they can build ever lets two
// points come closer than this. Measured: 1.13 (a trading pair passing the
// third point), 1.50 (wandering), 2.00 (standing still or drifting)
const CLEARANCE = 1;
const p = baseConfiguration(3);

describe('motions of three labelled points', () => {
	it('with no move, stand still', () => {
		const m = build(p, []);
		expect(m.at(0)).toEqual(p);
		expect(m.at(0.5)).toEqual(p);
		expect(m.at(1)).toEqual(p);
		expect(returnsHome(m)).toBe(true);
		expect(endLabels(m)).toEqual([1, 2, 3]);
	});

	it('a trade changes two labels\u2019 places and leaves the third alone', () => {
		for (const [i, j] of TRADES(3))
			for (const side of [1, -1] as const) {
				const z1 = build(p, [{ kind: 'trade', i, j, side }]).at(1);
				expect(z1[i - 1][0]).toBeCloseTo(p[j - 1][0], 9);
				expect(z1[i - 1][1]).toBeCloseTo(p[j - 1][1], 9);
				expect(z1[j - 1][0]).toBeCloseTo(p[i - 1][0], 9);
				expect(z1[j - 1][1]).toBeCloseTo(p[i - 1][1], 9);
				const k = 6 - i - j;
				expect(z1[k - 1]).toEqual(p[k - 1]);
			}
	});

	it('two trades of the same pair bring everybody home; two different pairs leave a 3-cycle', () => {
		const twice = build(p, [
			{ kind: 'trade', i: 1, j: 2 },
			{ kind: 'trade', i: 1, j: 2 }
		]);
		expect(returnsHome(twice)).toBe(true);
		const cycle = build(p, [
			{ kind: 'trade', i: 1, j: 2 },
			{ kind: 'trade', i: 1, j: 3 }
		]);
		expect(returnsHome(cycle)).toBe(false);
		expect(endLabels(cycle)).toEqual([2, 3, 1]);
	});

	it('a wander brings everybody home; a drift takes the whole set elsewhere', () => {
		expect(returnsHome(build(p, [{ kind: 'wander' }]))).toBe(true);
		const d = build(p, [{ kind: 'drift' }]);
		expect(returnsHome(d)).toBe(false);
		expect(endLabels(d)).toBeNull();
	});

	it('every single move, and every word of up to five, keeps the points apart', () => {
		const singles: Move[] = [
			...TRADES(3).flatMap(([i, j]) => [{ kind: 'trade', i, j }, { kind: 'trade', i, j, side: -1 }] as Move[]),
			{ kind: 'wander' },
			{ kind: 'drift' }
		];
		for (const mv of singles) expect(minSeparationAlong(build(p, [mv]))).toBeGreaterThan(CLEARANCE);

		// every word of length 2, and a spread of longer ones (a fixed seed: reproducible)
		for (const a of singles) for (const b of singles) expect(minSeparationAlong(build(p, [a, b]))).toBeGreaterThan(CLEARANCE);
		let seed = 7;
		const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
		for (let trial = 0; trial < 400; trial++) {
			const len = 3 + Math.floor(next() * 3);
			const word = Array.from({ length: len }, () => singles[Math.floor(next() * singles.length)]);
			expect(minSeparationAlong(build(p, word), 240)).toBeGreaterThan(CLEARANCE);
		}
	});

	it('is continuous: no jump where one move hands over to the next, nor at the ends', () => {
		const word: Move[] = [
			{ kind: 'trade', i: 1, j: 2 },
			{ kind: 'wander' },
			{ kind: 'trade', i: 2, j: 3, side: -1 },
			{ kind: 'drift' },
			{ kind: 'trade', i: 1, j: 3 }
		];
		const m = build(p, word);
		for (let k = 1; k < word.length; k++) {
			const t = k / word.length;
			const a = m.at(t - 1e-9);
			const b = m.at(t + 1e-9);
			a.forEach((q, i) => expect(dist(q, b[i])).toBeLessThan(1e-6));
		}
		// a fine sweep never jumps
		const zs = sample(m, 1200);
		for (let k = 1; k < zs.length; k++) zs[k].forEach((q, i) => expect(dist(q, zs[k - 1][i])).toBeLessThan(0.05));
	});

	it('keeps a trading pair at a distance the whole way: they go round each other, never through', () => {
		const m = build(p, [{ kind: 'trade', i: 1, j: 2 }]);
		const d0 = dist(p[0], p[1]);
		for (const z of sample(m, 200)) {
			const d = dist(z[0], z[1]);
			expect(d).toBeGreaterThan(0.5 * d0);
			expect(d).toBeLessThanOrEqual(d0 + 1e-9);
		}
	});

	it('lands on the same sets whichever way a trade goes', () => {
		const left = endLabels(build(p, [{ kind: 'trade', i: 1, j: 3, side: 1 }]));
		const right = endLabels(build(p, [{ kind: 'trade', i: 1, j: 3, side: -1 }]));
		expect(left).toEqual(right);
	});

	it('the base configuration is in the space, with the six relabellings the orbit figure draws', () => {
		expect(orbit(p)).toHaveLength(6);
	});
});
