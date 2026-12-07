// Preimage of a small arc of the base circle under t ↦ e^{2πit} restricted to
// the half-open interval E = [0, 2) (the two-turn spiral). Used by NotABundle.svelte
// to decide whether p⁻¹(U) over the arc (β − ε, β + ε) looks like two clean copies
// of U, or breaks into extra half-pieces near the ends of E (β within ε of 0 mod 1).

export type Piece = { lo: number; hi: number };

const mod1 = (x: number) => ((x % 1) + 1) % 1;

/**
 * Pieces of E = [0, 2) that map into the arc (β − ε, β + ε) mod 1 under
 * t ↦ t mod 1, i.e. E ∩ ⋃_k (β − ε + k, β + ε + k) for k ranging over the
 * integers that matter for t ∈ [0, 2).
 */
export function spiralPreimage(beta: number, eps: number): Piece[] {
	const b = mod1(beta);
	const pieces: Piece[] = [];
	for (let k = -1; k <= 2; k++) {
		const lo = Math.max(0, b - eps + k);
		const hi = Math.min(2, b + eps + k);
		if (hi > lo) pieces.push({ lo, hi });
	}
	// merge touching/overlapping pieces (can't happen for eps < 0.5, but keep robust)
	pieces.sort((a, c) => a.lo - c.lo);
	const merged: Piece[] = [];
	for (const p of pieces) {
		const last = merged[merged.length - 1];
		if (last && p.lo <= last.hi + 1e-9) last.hi = Math.max(last.hi, p.hi);
		else merged.push({ ...p });
	}
	return merged;
}

/** True when β is close enough to 0 (mod 1) that the preimage of U splits into
 *  three pieces instead of two (the end of the spiral falls inside U). */
export function isBoundaryCase(beta: number, eps: number): boolean {
	const b = mod1(beta);
	return b < eps || b > 1 - eps;
}
