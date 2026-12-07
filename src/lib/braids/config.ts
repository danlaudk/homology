// Configurations of n labelled points in the plane, and the symmetric group's
// action on them: the pure engine behind the configuration-space figures. No
// DOM, no Svelte. Every claim a figure makes about orbits, freeness or winding
// is computed here and pinned by tests.

/** a complex number, as a pair (Re, Im) */
export type Pt = readonly [number, number];
/** an ordered configuration (z₁, …, zₙ): index k − 1 is where the point labelled k sits */
export type Conf = readonly Pt[];
/** a permutation σ of {1, …, n} as its list of images: σ[i − 1] = σ(i) */
export type Perm = readonly number[];

/** two points closer than this are the same point */
export const TOUCH = 1e-6;

export const dist = (a: Pt, b: Pt): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** z₁ − z₂ as a complex number */
export const difference = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];

/** the smallest distance between two points of a configuration (Infinity for fewer than two) */
export function minSeparation(z: Conf): number {
	let m = Infinity;
	for (let i = 0; i < z.length; i++) for (let j = i + 1; j < z.length; j++) m = Math.min(m, dist(z[i], z[j]));
	return m;
}

// ── permutations ───────────────────────────────────────────────────────────

export function identity(n: number): Perm {
	return Array.from({ length: n }, (_, i) => i + 1);
}

/** σ ∘ τ: τ first, then σ */
export function compose(sigma: Perm, tau: Perm): Perm {
	return tau.map((k) => sigma[k - 1]);
}

export function inverse(sigma: Perm): Perm {
	const out = [...sigma];
	sigma.forEach((k, i) => (out[k - 1] = i + 1));
	return out;
}

/** the transposition (i j) of {1, …, n} */
export function transposition(n: number, i: number, j: number): Perm {
	const t = [...identity(n)];
	[t[i - 1], t[j - 1]] = [t[j - 1], t[i - 1]];
	return t;
}

/** all n! permutations of {1, …, n}, lexicographic */
export function allPermutations(n: number): Perm[] {
	const out: Perm[] = [];
	const used: boolean[] = new Array(n).fill(false);
	const cur: number[] = [];
	const visit = () => {
		if (cur.length === n) {
			out.push([...cur]);
			return;
		}
		for (let k = 1; k <= n; k++) {
			if (used[k - 1]) continue;
			used[k - 1] = true;
			cur.push(k);
			visit();
			cur.pop();
			used[k - 1] = false;
		}
	};
	visit();
	return out;
}

/** the permutation as a word, e.g. "213" when 1 has the label 2, 2 has 1, 3 has 3 */
export const permWord = (sigma: Perm): string => sigma.join('');

/** the permutation as a product of cycles for TeX, fixed points left out: "(1\\,2)", "(1\\,2\\,3)", or "e" */
export function cycleTeX(sigma: Perm): string {
	const seen: boolean[] = new Array(sigma.length).fill(false);
	const cycles: string[] = [];
	for (let i = 1; i <= sigma.length; i++) {
		if (seen[i - 1]) continue;
		const cyc: number[] = [];
		for (let k = i; !seen[k - 1]; k = sigma[k - 1]) {
			seen[k - 1] = true;
			cyc.push(k);
		}
		if (cyc.length > 1) cycles.push(`(${cyc.join('\\,')})`);
	}
	return cycles.length ? cycles.join('') : 'e';
}

// ── the action on configurations ───────────────────────────────────────────

/**
 * σ·z⃗ = (z_{σ⁻¹(1)}, …, z_{σ⁻¹(n)}): σ permutes the coordinates. With the
 * inverse in the index this is a left action, σ·(τ·z⃗) = (στ)·z⃗.
 */
export function act(sigma: Perm, z: Conf): Conf {
	return inverse(sigma).map((k) => z[k - 1]);
}

export function sameConf(a: Conf, b: Conf, tol = TOUCH): boolean {
	return a.length === b.length && a.every((p, i) => dist(p, b[i]) <= tol);
}

/** the same set of positions, whatever the labels (points are matched to their nearest) */
export function sameSet(a: Conf, b: Conf, tol = TOUCH): boolean {
	if (a.length !== b.length) return false;
	const used: boolean[] = new Array(b.length).fill(false);
	for (const p of a) {
		let best = -1;
		let bd = Infinity;
		b.forEach((q, j) => {
			const d = dist(p, q);
			if (d < bd) {
				bd = d;
				best = j;
			}
		});
		if (bd > tol || used[best]) return false;
		used[best] = true;
	}
	return true;
}

/** the permutations that fix z⃗: the stabilizer, trivial exactly where the action is free */
export function stabilizer(z: Conf, tol = TOUCH): Perm[] {
	return allPermutations(z.length).filter((sigma) => sameConf(act(sigma, z), z, tol));
}

/**
 * the orbit of z⃗: its distinct points, each with the first permutation (in
 * lexicographic order) that carries z⃗ there.
 */
export function orbit(z: Conf, tol = TOUCH): { sigma: Perm; point: Conf }[] {
	const out: { sigma: Perm; point: Conf }[] = [];
	for (const sigma of allPermutations(z.length)) {
		const point = act(sigma, z);
		if (!out.some((o) => sameConf(o.point, point, tol))) out.push({ sigma, point });
	}
	return out;
}

// ── winding ────────────────────────────────────────────────────────────────

/**
 * Signed number of times a polyline winds round a point, anticlockwise
 * positive; fractional while the path is open. NaN if the path runs through
 * the point.
 */
export function winding(path: readonly Pt[], centre: Pt): number {
	let total = 0;
	let prev: number | null = null;
	for (const q of path) {
		const dx = q[0] - centre[0];
		const dy = q[1] - centre[1];
		if (Math.hypot(dx, dy) < TOUCH) return NaN;
		const ang = Math.atan2(dy, dx);
		if (prev !== null) {
			let d = ang - prev;
			if (d > Math.PI) d -= 2 * Math.PI;
			else if (d < -Math.PI) d += 2 * Math.PI;
			total += d;
		}
		prev = ang;
	}
	return total / (2 * Math.PI);
}
