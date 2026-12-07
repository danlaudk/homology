// copied from big-picture/horizons/hopf.ts, with a cap-boundary sampler and a
// clamped fibre curve added for this figure.
//
// The Hopf fibration S³ → S², and stereographic projection of its fibres to ℝ³.
//
// A point of S² with polar angle θ (from the north pole) and longitude φ has
// fibre { (z₁, z₂) = (cos(θ/2) e^{i(φ+ψ)}, sin(θ/2) e^{iψ}) : ψ ∈ [0, 2π) } ⊂ S³ ⊂ ℂ².
// Stereographic projection from (0, 0, 0, 1) sends (x₁, y₁, x₂, y₂) ↦ (x₁, y₁, x₂)/(1 − y₂).

import type * as THREE_NS from 'three';

export type V3 = [number, number, number];
export type V4 = [number, number, number, number];

export function fibrePoint4(theta: number, phi: number, psi: number): V4 {
	const a = Math.cos(theta / 2);
	const b = Math.sin(theta / 2);
	return [a * Math.cos(phi + psi), a * Math.sin(phi + psi), b * Math.cos(psi), b * Math.sin(psi)];
}

export function stereo([x1, y1, x2, y2]: V4): V3 {
	const s = 1 / (1 - y2);
	return [x1 * s, y1 * s, x2 * s];
}

export function fibrePoint(theta: number, phi: number, psi: number): V3 {
	return stereo(fibrePoint4(theta, phi, psi));
}

/** The Hopf map h(z₁, z₂) = (2 z₁ z̄₂, |z₁|² − |z₂|²) ∈ S² ⊂ ℂ × ℝ. */
export function hopfMap([x1, y1, x2, y2]: V4): V3 {
	// z₁ z̄₂ = (x1 + i y1)(x2 − i y2)
	const re = x1 * x2 + y1 * y2;
	const im = y1 * x2 - x1 * y2;
	return [2 * re, 2 * im, x1 * x1 + y1 * y1 - x2 * x2 - y2 * y2];
}

/** Sample a fibre as a closed polyline of n points in ℝ³. */
export function fibrePolyline(theta: number, phi: number, n = 160): V3[] {
	return Array.from({ length: n }, (_, k) => fibrePoint(theta, phi, (2 * Math.PI * k) / n));
}

/**
 * Gauss linking number of two closed polylines (numerical):
 *   lk = (1/4π) ∮∮ (r₁ − r₂) · (dr₁ × dr₂) / |r₁ − r₂|³.
 */
export function linkingNumber(A: V3[], B: V3[]): number {
	let s = 0;
	for (let i = 0; i < A.length; i++) {
		const a0 = A[i];
		const a1 = A[(i + 1) % A.length];
		const am: V3 = [(a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2, (a0[2] + a1[2]) / 2];
		const da: V3 = [a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]];
		for (let j = 0; j < B.length; j++) {
			const b0 = B[j];
			const b1 = B[(j + 1) % B.length];
			const bm: V3 = [(b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2, (b0[2] + b1[2]) / 2];
			const db: V3 = [b1[0] - b0[0], b1[1] - b0[1], b1[2] - b0[2]];
			const r: V3 = [am[0] - bm[0], am[1] - bm[1], am[2] - bm[2]];
			const cross: V3 = [da[1] * db[2] - da[2] * db[1], da[2] * db[0] - da[0] * db[2], da[0] * db[1] - da[1] * db[0]];
			const d = Math.hypot(r[0], r[1], r[2]);
			s += (r[0] * cross[0] + r[1] * cross[1] + r[2] * cross[2]) / (d * d * d);
		}
	}
	return s / (4 * Math.PI);
}

/** A point of the base sphere S² (unit vector) from polar angle θ and longitude φ. */
export function basePoint(theta: number, phi: number): V3 {
	return [Math.sin(theta) * Math.cos(phi), Math.sin(theta) * Math.sin(phi), Math.cos(theta)];
}

/** The point of S² antipodal to (θ, φ). */
export function antipode(theta: number, phi: number): [number, number] {
	return [Math.PI - theta, phi + Math.PI];
}

/**
 * A point at angular (spherical) distance ρ from the centre b = (θ_b, φ_b), at
 * azimuth α around b. Built by taking the point at colatitude ρ from the north
 * pole and rotating the north pole onto b (a rotation about the y-axis through
 * θ_b, since b itself has longitude φ_b — we rotate in the meridian plane and
 * then shift the longitude by φ_b).
 */
export function capBoundaryPoint(thetaB: number, phiB: number, rho: number, alpha: number): [number, number] {
	const x0 = Math.sin(rho) * Math.cos(alpha);
	const y0 = Math.sin(rho) * Math.sin(alpha);
	const z0 = Math.cos(rho);
	// rotate about the y-axis by θ_b: carries the north pole (0,0,1) to (sin θ_b, 0, cos θ_b)
	const x1 = x0 * Math.cos(thetaB) + z0 * Math.sin(thetaB);
	const y1 = y0;
	const z1 = -x0 * Math.sin(thetaB) + z0 * Math.cos(thetaB);
	const theta = Math.acos(Math.max(-1, Math.min(1, z1)));
	const phi = Math.atan2(y1, x1) + phiB;
	return [theta, phi];
}

/** Clamp a point of ℝ³ to lie within radius R of the origin, direction preserved. */
export function clamp3(p: V3, R: number): V3 {
	const n = Math.hypot(p[0], p[1], p[2]);
	if (n <= R) return p;
	const s = R / n;
	return [p[0] * s, p[1] * s, p[2] * s];
}

/**
 * A three.js curve tracing the stereographic image of one Hopf fibre, with the
 * axes arranged for display (as in the horizons figure) and clamped to radius
 * `maxR` so the fibre that passes near the point at infinity (θ close to π)
 * renders as a long but finite segment instead of blowing up.
 */
type FibreCtor = new (theta: number, phi: number, scale: number, maxR: number) => THREE_NS.Curve<THREE_NS.Vector3>;
const fibreClasses = new WeakMap<object, FibreCtor>();

export function fibreCurve(
	THREE: typeof THREE_NS,
	theta: number,
	phi: number,
	scale: number,
	maxR = 6
): THREE_NS.Curve<THREE_NS.Vector3> {
	let Ctor = fibreClasses.get(THREE);
	if (!Ctor) {
		Ctor = class extends THREE.Curve<THREE_NS.Vector3> {
			theta: number;
			phi: number;
			scale: number;
			maxR: number;
			constructor(theta: number, phi: number, scale: number, maxR: number) {
				super();
				this.theta = theta;
				this.phi = phi;
				this.scale = scale;
				this.maxR = maxR;
			}
			override getPoint(t: number, target = new THREE.Vector3()) {
				const [x, y, z] = fibrePoint(this.theta, this.phi, 2 * Math.PI * t);
				const [cx, cy, cz] = clamp3([x * this.scale, z * this.scale, y * this.scale], this.maxR);
				return target.set(cx, cy, cz);
			}
		};
		fibreClasses.set(THREE, Ctor);
	}
	return new Ctor(theta, phi, scale, maxR);
}
