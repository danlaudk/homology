// Motions of n labelled points in the plane: continuous paths t ↦ z⃗(t) in the
// configuration space, built from three kinds of move. A figure scrubs time
// along such a motion and asks whether it comes home, point by point or only
// as a set. Pure: no DOM, no Svelte; the tests pin that no motion ever lets
// two points touch.

import { sameSet, type Conf, type Pt } from './config';

export type Move =
	| { kind: 'trade'; i: number; j: number; side?: 1 | -1 }
	| { kind: 'wander' }
	| { kind: 'drift' };

export interface Motion {
	/** number of points */
	n: number;
	/** the configuration at time t ∈ [0, 1] */
	at(t: number): Conf;
}

/** how far a trading pair bulges out of the line joining it: an ellipse, not a circle, so a trade stays clear of the other points */
const FLAT = 0.6;
/** radius of the little circle a point wanders round */
const PETAL = 0.2;
/** where every point ends after a drift */
const DRIFT: Pt = [0.38, -0.3];
/** where each point's circle is centred, as an angle, so that the petals point different ways */
const PETAL_ANGLE = [Math.PI / 2, (7 * Math.PI) / 6, (11 * Math.PI) / 6];

/** a step that starts and ends at rest (third-order smooth step) */
export const ease = (s: number) => s * s * s * (10 + s * (6 * s - 15));

/**
 * the base configuration the figures start from. For three points an
 * equilateral triangle of side 2, 1 and 2 at the bottom corners and 3 on top:
 * whichever pair trades, the third sits straight ahead of their midpoint, as
 * far from both halves of their ellipse as it can be.
 */
export function baseConfiguration(n = 3): Conf {
	if (n === 2) return [
		[-1, -0.5],
		[1, -0.5]
	];
	if (n !== 3) throw new Error('the figures are drawn for two or three points');
	const h = Math.sqrt(3); // the height of the triangle
	return [
		[-1, -h / 3],
		[1, -h / 3],
		[0, (2 * h) / 3]
	];
}

/** the moves the figures offer */
export const TRADES = (n: number) => {
	const out: [number, number][] = [];
	for (let i = 1; i <= n; i++) for (let j = i + 1; j <= n; j++) out.push([i, j]);
	return out;
};

/** one move, from the configuration z at its own time s ∈ [0, 1] */
function step(z: Conf, move: Move, s: number): Conf {
	if (move.kind === 'wander') {
		// each point runs once round a circle of radius PETAL through its own
		// position (the circle's centre lies from it in the direction phi), so
		// it is back home at s = 1
		return z.map((p, k) => {
			const phi = PETAL_ANGLE[k % 3];
			const th = phi + 2 * Math.PI * ease(s);
			return [p[0] + PETAL * (Math.cos(phi) - Math.cos(th)), p[1] + PETAL * (Math.sin(phi) - Math.sin(th))];
		});
	}
	if (move.kind === 'drift') {
		const e = ease(s);
		return z.map((p) => [p[0] + DRIFT[0] * e, p[1] + DRIFT[1] * e]);
	}
	// a trade: i and j change places along the two halves of an ellipse round
	// their midpoint, one passing either side of the other
	const a = z[move.i - 1];
	const b = z[move.j - 1];
	const h: Pt = [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2];
	const side = move.side ?? 1;
	const perp: Pt = [-h[1] * FLAT * side, h[0] * FLAT * side];
	const th = Math.PI * ease(s);
	const along = 1 - Math.cos(th);
	const out = Math.sin(th);
	return z.map((p, k) => {
		if (k === move.i - 1) return [a[0] + along * h[0] + out * perp[0], a[1] + along * h[1] + out * perp[1]];
		if (k === move.j - 1) return [b[0] - along * h[0] - out * perp[0], b[1] - along * h[1] - out * perp[1]];
		return p;
	});
}

/** the moves one after another, each starting where the last ended, in equal slices of the time [0, 1] */
export function build(z0: Conf, moves: readonly Move[]): Motion {
	const count = moves.length;
	// where each move starts
	const starts: Conf[] = [z0];
	for (const m of moves) starts.push(step(starts[starts.length - 1], m, 1));
	return {
		n: z0.length,
		at(t) {
			if (!count) return z0;
			const x = Math.min(count, Math.max(0, t)) * count;
			const m = Math.min(count - 1, Math.floor(x));
			return step(starts[m], moves[m], x - m);
		}
	};
}

/** the configurations along the motion, from t = 0 to t = 1 inclusive */
export function sample(motion: Motion, count: number): Conf[] {
	return Array.from({ length: count + 1 }, (_, k) => motion.at(k / count));
}

/** the closest any two points ever come along the motion */
export function minSeparationAlong(motion: Motion, count = 400): number {
	let m = Infinity;
	for (const z of sample(motion, count)) {
		for (let i = 0; i < z.length; i++)
			for (let j = i + 1; j < z.length; j++) m = Math.min(m, Math.hypot(z[i][0] - z[j][0], z[i][1] - z[j][1]));
	}
	return m;
}

/** every label is back at its own starting position */
export function returnsHome(motion: Motion, tol = 1e-6): boolean {
	const z0 = motion.at(0);
	const z1 = motion.at(1);
	return z0.every((p, k) => Math.hypot(p[0] - z1[k][0], p[1] - z1[k][1]) <= tol);
}

/**
 * which label sits at each starting position at the end: slots[j] is the
 * label found at the (j + 1)-th starting position. Null when the end is not
 * the same set of positions at all.
 */
export function endLabels(motion: Motion, tol = 1e-6): number[] | null {
	const z0 = motion.at(0);
	const z1 = motion.at(1);
	if (!sameSet(z0, z1, tol)) return null;
	return z0.map((p) => z1.findIndex((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) <= tol) + 1);
}
