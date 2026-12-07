// Shared geometry and arithmetic for the covering ℝ → S¹ drawn as a helix over
// a base circle (Figures 3.7.1 HelixFibres and 3.7.4 HelixLift).

/** Radius of the helix and its base circle. */
export const R = 1.4;
/** Height climbed per unit of t. */
export const H = 0.55;
/** Height of the helix at t = 0 (the helix's own vertical offset). */
export const BASE_Y = -2.0;
/** The window of t drawn by default. */
export const WINDOW: [number, number] = [-2, 3];
/**
 * Height at which the base circle is drawn: clearly below the lowest coil of
 * the helix over the visible window, so p really does send every point
 * "straight down" to it, instead of it sitting level with t = 0 among the coils.
 */
export const DRAW_BASE_Y = BASE_Y + H * WINDOW[0] - 1.2;

/** The point p(t) = (R cos 2πt, BASE_Y + H·t, R sin 2πt) of the helix over ℝ. */
export function helixPoint(t: number): [number, number, number] {
	const a = 2 * Math.PI * t;
	return [R * Math.cos(a), BASE_Y + H * t, R * Math.sin(a)];
}

/** The point of the base circle (drawn below the helix) at angle β (turns). */
export function basePoint(beta: number): [number, number, number] {
	const a = 2 * Math.PI * beta;
	return [R * Math.cos(a), DRAW_BASE_Y, R * Math.sin(a)];
}

/** The fibre p⁻¹(b) = {β + k : k ∈ ℤ} inside the window, as a sorted list of t. */
export function fibrePoints(beta: number, window: [number, number] = WINDOW): number[] {
	const [lo, hi] = window;
	const kMin = Math.ceil(lo - beta);
	const kMax = Math.floor(hi - beta);
	const pts: number[] = [];
	for (let k = kMin; k <= kMax; k++) pts.push(beta + k);
	return pts;
}

/**
 * The preimage p⁻¹(U) of the arc U = (β−ε, β+ε), as disjoint pieces [lo, hi] of t
 * inside the window, merging pieces that touch or overlap (this happens once ε
 * reaches 0.5 and U is the whole circle: the pieces join into one helix).
 */
export function arcPieces(beta: number, eps: number, window: [number, number] = WINDOW): [number, number][] {
	const [lo, hi] = window;
	const kMin = Math.floor(lo - beta - eps) - 1;
	const kMax = Math.ceil(hi - beta + eps) + 1;
	const raw: [number, number][] = [];
	for (let k = kMin; k <= kMax; k++) {
		const a = Math.max(beta + k - eps, lo);
		const b = Math.min(beta + k + eps, hi);
		if (b > a) raw.push([a, b]);
	}
	raw.sort((x, y) => x[0] - y[0]);
	const merged: [number, number][] = [];
	for (const [a, b] of raw) {
		const last = merged[merged.length - 1];
		if (last && a <= last[1] + 1e-9) last[1] = Math.max(last[1], b);
		else merged.push([a, b]);
	}
	return merged;
}

/**
 * The lift of the loop γ_{n,w}(s) = p(n·s + 0.35·w·sin(2πs)) to the helix,
 * starting at t = 0: γ̃(s) = n·s + 0.35·w·sin(2πs). γ̃(0) = 0, γ̃(1) = n for
 * every w (sin(2π) = 0), whatever the deformation w.
 */
export function lift(n: number, w: number, s: number): number {
	return n * s + 0.35 * w * Math.sin(2 * Math.PI * s);
}

/**
 * A point of the loop on the base, drawn slightly outside and above the circle
 * (growing with s) so that several windings stay visible instead of overlapping.
 */
export function baseLoopPoint(n: number, w: number, s: number): [number, number, number] {
	const a = 2 * Math.PI * lift(n, w, s);
	const radius = R + 0.18 * s;
	const y = DRAW_BASE_Y + 0.12 * s;
	return [radius * Math.cos(a), y, radius * Math.sin(a)];
}
