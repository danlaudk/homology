// Module-level curve classes for TwistedBands (Figure 3.7.3). THREE.Curve's
// constructor is protected, so these must live at module scope, not nested
// inside a Svelte component function.
import * as THREE from 'three';
import { BASE_R, BASE_Y } from './bands';

/** The base circle the bundle sits over. */
export class BaseCircle extends THREE.Curve<THREE.Vector3> {
	constructor() {
		super();
	}
	override getPoint(t: number, target = new THREE.Vector3()) {
		const th = 2 * Math.PI * t;
		return target.set(BASE_R * Math.cos(th), BASE_Y, BASE_R * Math.sin(th));
	}
}

/** The teal arc U on the base circle, from angle s0 to s1 (turns). */
export class ArcCurve extends THREE.Curve<THREE.Vector3> {
	constructor(
		public s0: number,
		public s1: number
	) {
		super();
	}
	override getPoint(t: number, target = new THREE.Vector3()) {
		const s = this.s0 + t * (this.s1 - this.s0);
		const th = 2 * Math.PI * s;
		return target.set(BASE_R * Math.cos(th), BASE_Y, BASE_R * Math.sin(th));
	}
}
