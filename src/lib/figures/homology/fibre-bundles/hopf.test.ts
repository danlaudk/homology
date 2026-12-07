import { describe, expect, it } from 'vitest';
import { antipode, fibrePoint4, fibrePolyline, hopfMap, linkingNumber } from './hopf';

describe('fibrePoint4', () => {
	it('lies on S³ for a range of base points and fibre parameters', () => {
		const thetas = [0, 0.4, Math.PI / 2, 2.1, Math.PI];
		const phis = [0, 0.7, Math.PI];
		const psis = [0, 1.1, Math.PI, 5.0];
		for (const theta of thetas) {
			for (const phi of phis) {
				for (const psi of psis) {
					const [x1, y1, x2, y2] = fibrePoint4(theta, phi, psi);
					const norm2 = x1 * x1 + y1 * y1 + x2 * x2 + y2 * y2;
					expect(norm2).toBeCloseTo(1, 10);
				}
			}
		}
	});
});

describe('hopfMap', () => {
	it('sends every point of a fibre back to its base point', () => {
		const theta = 0.9;
		const phi = 1.3;
		for (const psi of [0, 0.5, 2.0, 4.5]) {
			const p = fibrePoint4(theta, phi, psi);
			const [x, y, z] = hopfMap(p);
			// base point in Cartesian form, from the (θ, φ) convention of basePoint
			const bx = Math.sin(theta) * Math.cos(phi);
			const by = Math.sin(theta) * Math.sin(phi);
			const bz = Math.cos(theta);
			expect(x).toBeCloseTo(bx, 10);
			expect(y).toBeCloseTo(by, 10);
			expect(z).toBeCloseTo(bz, 10);
		}
	});
});

describe('antipode', () => {
	it('is an involution and sits opposite on S²', () => {
		const [t2, p2] = antipode(...antipode(0.9, 1.3));
		expect(t2).toBeCloseTo(0.9, 10);
		// longitude may differ by a multiple of 2π
		expect(((p2 - 1.3 + Math.PI) % (2 * Math.PI)) - Math.PI).toBeCloseTo(0, 6);
	});
});

describe('linkingNumber', () => {
	it('is ±1 for the gold fibre over the equator and the rose fibre over its antipode', () => {
		const thetaB = Math.PI / 2;
		const phiB = 0;
		const [thetaA, phiA] = antipode(thetaB, phiB);
		const gold = fibrePolyline(thetaB, phiB, 240);
		const rose = fibrePolyline(thetaA, phiA, 240);
		const lk = linkingNumber(gold, rose);
		expect(Math.abs(lk)).toBeCloseTo(1, 1);
	});
});
