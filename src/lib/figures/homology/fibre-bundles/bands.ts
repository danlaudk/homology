// Geometry and colour helpers for TwistedBands (Figure 3.7.3): the cylinder and
// the Möbius band as circle-fibred line bundles over S¹, with a painted
// trivialization over an arc U.

export type Kind = 'cylinder' | 'mobius';

const TAU = Math.PI * 2;

/** Core circle radius (band) and the base circle it sits above. */
export const CORE_R = 1.6;
export const CORE_Y = 0.4;
export const HALF_WIDTH = 0.45;
export const BASE_R = 1.6;
export const BASE_Y = -1.1;

/**
 * A point of the band at angle s (turns, any real number) and fibre
 * coordinate w ∈ [−1, 1]: core(s) + w · n(s), where n(s) is the fibre
 * direction — vertical for the cylinder, and rotating by half a turn as s
 * goes from 0 to 1 for the Möbius band (so n(s + 1) = −n(s)).
 */
export function bandPoint(kind: Kind, s: number, w: number): [number, number, number] {
	const th = TAU * s;
	const cx = CORE_R * Math.cos(th);
	const cz = CORE_R * Math.sin(th);
	if (kind === 'cylinder') return [cx, CORE_Y + w * HALF_WIDTH, cz];
	const vert = Math.cos(Math.PI * s);
	const rad = Math.sin(Math.PI * s);
	return [cx + w * HALF_WIDTH * rad * Math.cos(th), CORE_Y + w * HALF_WIDTH * vert, cz + w * HALF_WIDTH * rad * Math.sin(th)];
}

/** The painted colour at fibre coordinate w: gold at w = +1, violet at w = −1. */
export function paintColor(w: number): [number, number, number] {
	const gold: [number, number, number] = [0.953, 0.769, 0.424];
	const violet: [number, number, number] = [0.643, 0.576, 1];
	const u = Math.max(0, Math.min(1, (w + 1) / 2));
	return [violet[0] + (gold[0] - violet[0]) * u, violet[1] + (gold[1] - violet[1]) * u, violet[2] + (gold[2] - violet[2]) * u];
}

/** The domain of U as an angle interval (turns), centred at 0 with half-width L/2. */
export function uDomain(L: number): { s0: number; s1: number } {
	return { s0: -L / 2, s1: L / 2 };
}

/** Whether U closes up into the whole circle (within the slider's step). */
export function isWholeCircle(L: number): boolean {
	return L >= 0.995;
}

/**
 * A seam appears exactly when U is the whole circle and the band is twisted:
 * the trivialization's two ends meet at the domain boundary (opposite angle
 * 0.5 turn from U's centre) with w flipped to −w.
 */
export function hasSeam(kind: Kind, L: number): boolean {
	return kind === 'mobius' && isWholeCircle(L);
}
