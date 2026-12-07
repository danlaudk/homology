import { describe, expect, it } from 'vitest';
import { arcPieces, fibrePoints, lift, WINDOW } from './helix';

describe('fibrePoints', () => {
	it('matches the default readout: β = 0.25 gives five points −1.75 … 2.25', () => {
		const pts = fibrePoints(0.25, WINDOW);
		expect(pts).toEqual([-1.75, -0.75, 0.25, 1.25, 2.25]);
	});
	it('every point is congruent to β mod 1', () => {
		for (const t of fibrePoints(0.25, WINDOW)) expect(Math.abs((t - 0.25) % 1)).toBeLessThan(1e-9);
	});
});

describe('arcPieces', () => {
	it('matches the default readout: β = 0.25, ε = 0.08 gives pieces at (0.17,0.33), (1.17,1.33), …', () => {
		const pieces = arcPieces(0.25, 0.08, WINDOW);
		expect(pieces.length).toBe(5);
		expect(pieces[2][0]).toBeCloseTo(0.17, 6);
		expect(pieces[2][1]).toBeCloseTo(0.33, 6);
		expect(pieces[3][0]).toBeCloseTo(1.17, 6);
		expect(pieces[3][1]).toBeCloseTo(1.33, 6);
	});
	it('merges into one piece covering the whole window when ε = 0.5 (U is the whole circle)', () => {
		const pieces = arcPieces(0.25, 0.5, WINDOW);
		expect(pieces.length).toBe(1);
		expect(pieces[0][0]).toBeCloseTo(WINDOW[0], 6);
		expect(pieces[0][1]).toBeCloseTo(WINDOW[1], 6);
	});
	it('stays disjoint for a small ε', () => {
		const pieces = arcPieces(0.25, 0.08, WINDOW);
		for (let i = 1; i < pieces.length; i++) expect(pieces[i][0]).toBeGreaterThan(pieces[i - 1][1]);
	});
});

describe('lift', () => {
	it('starts at 0 and ends at n for every deformation w (winding number n)', () => {
		for (const n of [-1, 0, 1, 2]) {
			for (const w of [0, 0.4, 1]) {
				expect(lift(n, w, 0)).toBeCloseTo(0, 9);
				expect(lift(n, w, 1)).toBeCloseTo(n, 9);
			}
		}
	});
	it('reduces to n·s when undeformed (w = 0)', () => {
		expect(lift(2, 0, 0.37)).toBeCloseTo(0.74, 9);
	});
});
