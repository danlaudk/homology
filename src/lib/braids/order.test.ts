import { describe, expect, it } from 'vitest';
import { allRankings, isStrictChain, lexLess, orderedBy, powersInZ, reversals, shifted } from './order';

describe('the powers of an element of ℤ', () => {
	it('form a strictly increasing chain when the element is positive, decreasing when negative', () => {
		expect(powersInZ(2, -3, 3)).toEqual([-6, -4, -2, 0, 2, 4, 6]);
		expect(isStrictChain(powersInZ(2, -3, 3))).toBe(true);
		expect(isStrictChain(powersInZ(-3, -3, 3))).toBe(false);
		// replacing g by its inverse is what the proof does
		expect(isStrictChain(powersInZ(-(-3), -3, 3))).toBe(true);
	});
	it('are all different, so no power of g ≠ 0 is 0 except the zeroth', () => {
		const ps = powersInZ(5, -20, 20);
		expect(new Set(ps).size).toBe(ps.length);
		expect(ps.filter((p) => p === 0)).toEqual([0]);
	});
});

describe('a lexicographic order on ℤ²', () => {
	it('is a strict total order that adding on the left does not change', () => {
		const pts: [number, number][] = [
			[0, 5],
			[1, -9],
			[-1, 100],
			[0, -2]
		];
		for (const a of pts) {
			expect(lexLess(a, a)).toBe(false);
			for (const b of pts) {
				if (a === b) continue;
				expect(lexLess(a, b) !== lexLess(b, a)).toBe(true);
				for (const h of [
					[3, 4],
					[-7, 2]
				] as [number, number][]) {
					const shiftedA: [number, number] = [h[0] + a[0], h[1] + a[1]];
					const shiftedB: [number, number] = [h[0] + b[0], h[1] + b[1]];
					expect(lexLess(shiftedA, shiftedB)).toBe(lexLess(a, b));
				}
			}
		}
	});
});

describe('the cyclic group ℤ/m', () => {
	it('reads back its own order when multiplied by 0', () => {
		const rank = [2, 0, 3, 1];
		expect(orderedBy(rank)).toEqual([1, 3, 0, 2]);
		expect(shifted(rank, 0)).toEqual([1, 3, 0, 2]);
		expect(reversals(rank, 0)).toBe(0);
	});
	it('reverses some pair under every nonzero multiplier, whatever order is chosen', () => {
		for (const m of [3, 4, 5]) {
			const rankings = allRankings(m);
			expect(rankings.length).toBe([1, 1, 2, 6, 24, 120][m]);
			for (const rank of rankings) for (let g = 1; g < m; g++) expect(reversals(rank, g)).toBeGreaterThan(0);
		}
	});
	it('counts the reversals in the usual order of ℤ/3 after adding 1', () => {
		// 0 < 1 < 2 becomes 1 < 2 < 0: 0 now sits above both 1 and 2
		expect(shifted([0, 1, 2], 1)).toEqual([1, 2, 0]);
		expect(reversals([0, 1, 2], 1)).toBe(2);
	});
});
