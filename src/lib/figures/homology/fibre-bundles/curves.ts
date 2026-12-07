// Parametric curves for the helix figures (3.7.1 HelixFibres, 3.7.4 HelixLift),
// kept at module level so `three`'s Curve base class (which has a protected
// constructor) can be subclassed without "declaring classes below the top
// level scope" warnings.
import * as THREE from 'three';
import { helixPoint, basePoint, baseLoopPoint, lift, WINDOW } from './helix';

/** The base circle at t = 0, i.e. y = BASE_Y. */
export class BaseCircleCurve extends THREE.Curve<THREE.Vector3> {
	constructor() {
		super();
	}
	override getPoint(t: number, target = new THREE.Vector3()) {
		const [x, y, z] = basePoint(t);
		return target.set(x, y, z);
	}
}

/** The whole visible window of the helix, faint, as context. */
export class HelixAllCurve extends THREE.Curve<THREE.Vector3> {
	constructor() {
		super();
	}
	override getPoint(t: number, target = new THREE.Vector3()) {
		const [x, y, z] = helixPoint(WINDOW[0] + t * (WINDOW[1] - WINDOW[0]));
		return target.set(x, y, z);
	}
}

/** A dim vertical drop line from a helix point p down to the base height. */
export class DropCurve extends THREE.Curve<THREE.Vector3> {
	constructor(
		public p: [number, number, number],
		public baseY: number
	) {
		super();
	}
	override getPoint(s: number, target = new THREE.Vector3()) {
		const [x, y, z] = this.p;
		return target.set(x, this.baseY + (y - this.baseY) * s, z);
	}
}

/** The arc U = (β−ε, β+ε) drawn on the base circle. */
export class ArcCurve extends THREE.Curve<THREE.Vector3> {
	constructor(
		public beta: number,
		public eps: number
	) {
		super();
	}
	override getPoint(s: number, target = new THREE.Vector3()) {
		const [x, y, z] = basePoint(this.beta - this.eps + s * 2 * this.eps);
		return target.set(x, y, z);
	}
}

/** One piece [lo, hi] of the preimage p⁻¹(U) on the helix. */
export class PieceCurve extends THREE.Curve<THREE.Vector3> {
	constructor(
		public lo: number,
		public hi: number
	) {
		super();
	}
	override getPoint(s: number, target = new THREE.Vector3()) {
		const [x, y, z] = helixPoint(this.lo + s * (this.hi - this.lo));
		return target.set(x, y, z);
	}
}

/** The loop γ_{n,w} drawn on (slightly outside) the base circle. */
export class LoopCurve extends THREE.Curve<THREE.Vector3> {
	constructor(
		public n: number,
		public w: number
	) {
		super();
	}
	override getPoint(s: number, target = new THREE.Vector3()) {
		const [x, y, z] = baseLoopPoint(this.n, this.w, s);
		return target.set(x, y, z);
	}
}

/** The lift γ̃_{n,w}, drawn on the helix from t = 0 to t = n. */
export class LiftCurve extends THREE.Curve<THREE.Vector3> {
	constructor(
		public n: number,
		public w: number
	) {
		super();
	}
	override getPoint(s: number, target = new THREE.Vector3()) {
		const [x, y, z] = helixPoint(lift(this.n, this.w, s));
		return target.set(x, y, z);
	}
}
