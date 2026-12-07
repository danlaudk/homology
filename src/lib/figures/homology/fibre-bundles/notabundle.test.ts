import { describe, expect, it } from 'vitest';
import { isBoundaryCase, spiralPreimage } from './notabundle';

describe('spiralPreimage', () => {
	it('gives two clean pieces away from the ends of the spiral', () => {
		const pieces = spiralPreimage(0.3, 0.06);
		expect(pieces).toHaveLength(2);
		expect(pieces[0]).toMatchObject({ lo: expect.closeTo(0.24, 5), hi: expect.closeTo(0.36, 5) });
		expect(pieces[1]).toMatchObject({ lo: expect.closeTo(1.24, 5), hi: expect.closeTo(1.36, 5) });
	});

	it('splits into three pieces near the seam at t = 0 / t = 2', () => {
		const pieces = spiralPreimage(0.02, 0.06);
		expect(pieces).toHaveLength(3);
		// the piece touching t = 0 and the piece touching t = 2 are half-arcs
		expect(pieces[0].lo).toBeCloseTo(0, 5);
		expect(pieces[2].hi).toBeCloseTo(2, 5);
	});

	it('also splits when β is just below 1 (mod 1 wrap)', () => {
		const pieces = spiralPreimage(0.985, 0.06);
		expect(pieces).toHaveLength(3);
	});

	it('agrees with isBoundaryCase on whether the split happens', () => {
		for (const beta of [0, 0.02, 0.05, 0.059, 0.2, 0.5, 0.9, 0.941, 0.95, 0.985, 0.999]) {
			const pieces = spiralPreimage(beta, 0.06);
			expect(pieces.length === 3).toBe(isBoundaryCase(beta, 0.06));
		}
	});
});
