import { describe, expect, it } from 'vitest';
import { braidStrands, permOfStrands, strandPieces } from './braidGeom';
import { permOfWord } from '$lib/braids/normalform';

describe('braidStrands', () => {
	it('matches permOfWord on a handful of signed words', () => {
		const cases: [number, number[]][] = [
			[3, [1, 2, 1]],
			[3, [-1, 2, -1]],
			[4, [1, 3, -2]],
			[5, [1, -2, 3, 4, -1]]
		];
		for (const [n, w] of cases) {
			expect(permOfStrands(braidStrands(n, w))).toEqual(permOfWord(n, w));
		}
	});

	it('every strand has one x per row, including the start', () => {
		const strands = braidStrands(3, [1, 2, 1]);
		for (const st of strands) expect(st.x).toHaveLength(4);
	});

	it('never throws on a letter out of range (|l| ≥ n, or l = 0): that row is skipped', () => {
		expect(() => braidStrands(2, [1, 2])).not.toThrow();
		expect(() => braidStrands(2, [0])).not.toThrow();
		expect(() => braidStrands(2, [-5])).not.toThrow();
		// the out-of-range letter draws no crossing; the strands run straight through that row
		const strands = braidStrands(2, [1, 2]);
		for (const st of strands) expect(st.x).toHaveLength(3);
		expect(strands[0].x[1]).toBe(1); // row 0: valid sigma_1, strands swap
		expect(strands[1].x[2]).toBe(0); // row 1: sigma_2 is out of range for n = 2, no swap
		expect(strands[0].x[2]).toBe(1);
	});
});

describe('strandPieces', () => {
	it('produces one piece for a straight run, two (with a gap) for an under-crossing', () => {
		const strands = braidStrands(3, [1]);
		// strand starting at 0 moves to 1 at row 0: it is "left", so for a positive
		// letter it passes under
		const under = strands[0];
		expect(under.under).toEqual([0]);
		expect(strandPieces(under, 40, 40)).toHaveLength(2);
		const over = strands[1];
		expect(over.under).toEqual([]);
		expect(strandPieces(over, 40, 40)).toHaveLength(1);
	});

	it('every piece is a well-formed SVG path', () => {
		const strands = braidStrands(4, [1, 3, -2, 2]);
		for (const st of strands) for (const d of strandPieces(st, 36, 34)) expect(d).toMatch(/^M-?\d/);
	});
});
