import { describe, expect, it } from 'vitest';
import { bandPoint, hasSeam, isWholeCircle, paintColor, uDomain } from './bands';

describe('bands', () => {
	it('paints gold at w = +1 and violet at w = −1', () => {
		const gold = paintColor(1);
		const violet = paintColor(-1);
		[0.953, 0.769, 0.424].forEach((v, i) => expect(gold[i]).toBeCloseTo(v, 5));
		[0.643, 0.576, 1].forEach((v, i) => expect(violet[i]).toBeCloseTo(v, 5));
		const mid = paintColor(0);
		expect(mid[0]).toBeCloseTo((0.953 + 0.643) / 2, 5);
	});

	it('centres U at angle 0 with half-width L/2', () => {
		expect(uDomain(0.4)).toEqual({ s0: -0.2, s1: 0.2 });
		expect(uDomain(1)).toEqual({ s0: -0.5, s1: 0.5 });
	});

	it('the Möbius fibre direction flips after one full turn', () => {
		const a = bandPoint('mobius', 0, 1);
		const b = bandPoint('mobius', 1, 1);
		const c = bandPoint('mobius', 1, -1);
		expect(a[1]).toBeCloseTo(c[1], 5);
		expect(a[0]).toBeCloseTo(c[0], 5);
		expect(b[1]).toBeCloseTo(-a[1] + 2 * 0.4, 5); // CORE_Y offset, see bandPoint
	});

	it('the cylinder never twists', () => {
		const a = bandPoint('cylinder', 0, 1);
		const b = bandPoint('cylinder', 1, 1);
		expect(a[1]).toBeCloseTo(b[1], 5);
	});

	it('a seam appears only for the Möbius band with U the whole circle', () => {
		expect(hasSeam('mobius', 1)).toBe(true);
		expect(hasSeam('mobius', 0.9)).toBe(false);
		expect(hasSeam('cylinder', 1)).toBe(false);
		expect(isWholeCircle(0.995)).toBe(true);
		expect(isWholeCircle(0.5)).toBe(false);
	});
});
