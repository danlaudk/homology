import { describe, expect, it } from 'vitest';
import { braidStrands, complexTeX, pathD, strandPieces } from './draw';

describe('formatting a complex number for a readout', () => {
	it('keeps the sign of both parts (a negative real part is not zero)', () => {
		expect(complexTeX([-1, -0.577])).toBe('-1.00 - 0.58i');
		expect(complexTeX([1, -0.55])).toBe('1.00 - 0.55i');
		expect(complexTeX([0.05, 1])).toBe('0.05 + 1.00i');
		expect(complexTeX([0, 0])).toBe('0.00 + 0.00i');
	});
	it('never shows a minus zero', () => {
		expect(complexTeX([-1e-7, -2e-7])).toBe('0.00 + 0.00i');
		expect(complexTeX([-0.001, 0.004])).toBe('0.00 + 0.00i');
	});
});

describe('a polyline as a path', () => {
	it('is empty for no points, open unless asked, and rounded to a tenth', () => {
		expect(pathD([])).toBe('');
		expect(pathD([[1, 2]])).toBe('M1.0 2.0');
		expect(pathD([[0, 0], [1.25, 3], [2, 4]])).toBe('M0.0 0.0L1.3 3.0L2.0 4.0');
		expect(pathD([[0, 0], [1, 0]], true)).toBe('M0.0 0.0L1.0 0.0Z');
	});
});

describe('a braid word drawn as strands', () => {
	it('gives every strand a position at every row', () => {
		const st = braidStrands([1, 2, 1], 4);
		expect(st.map((s) => s.x)).toEqual([
			[0, 1, 2, 2],
			[1, 0, 0, 1],
			[2, 2, 1, 0],
			[3, 3, 3, 3]
		]);
		// the strand moving to the right passes under
		// every crossing has exactly one strand under it
		expect(st.map((s) => s.under)).toEqual([[0, 1], [2], [], []]);
		expect(braidStrands([], 4).map((s) => s.x)).toEqual([[0], [1], [2], [3]]);
	});
	it('breaks a strand where it passes under, and only there', () => {
		const [a, b] = braidStrands([1, 3], 4);
		// the strand that passes over is drawn whole, the one that passes under in two pieces
		expect(strandPieces(b, 0.3)).toEqual(['M1.00 0.00L0.00 1.00', 'M0.00 1.00L0.00 2.00']);
		expect(strandPieces(a, 0.3)).toEqual(['M0.00 0.00L0.39 0.39', 'M0.61 0.61L1.00 1.00', 'M1.00 1.00L1.00 2.00']);
	});
});
