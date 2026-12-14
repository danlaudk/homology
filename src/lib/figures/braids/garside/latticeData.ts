// Layout and edge data for Figure B2.2 (LatticeExplorer): two Hasse diagrams
// drawn the same way — the divisors of 60 under divisibility, and the simple
// elements of B₃⁺/B₄⁺ (prefixes of Δ) under ≼. Nothing here knows about the
// DOM; it only computes node positions, edges and meet/join.
import { allSimples, compose, delta, identityPerm, joinSimple, lengthSimple, meetSimple, wordOfSimple, type Perm, type Word } from '$lib/braids/normalform';

export interface LayoutNode {
	id: string;
	level: number;
	x: number;
	y: number;
}

export interface NumberNode extends LayoutNode {
	kind: 'number';
	value: number;
}

export interface BraidNode extends LayoutNode {
	kind: 'braid';
	perm: Perm;
	word: Word;
}

export type LatticeNode = NumberNode | BraidNode;

export interface LatticeEdge {
	from: string;
	to: string;
	/** a prime (numbers) or a generator index (braids), for the faint edge legend */
	tag: number;
}

export interface LatticeGraph {
	nodes: LatticeNode[];
	edges: LatticeEdge[];
	byId: Map<string, LatticeNode>;
	levels: LatticeNode[][];
}

const ROW_GAP = 1;
const GAP = 1;

function layoutLevels(levels: { id: string }[][]): Map<string, { x: number; y: number }> {
	const pos = new Map<string, { x: number; y: number }>();
	const maxLevel = levels.length - 1;
	const widest = Math.max(...levels.map((l) => l.length));
	for (let level = 0; level <= maxLevel; level++) {
		const row = levels[level];
		const y = (maxLevel - level) * ROW_GAP;
		const span = (row.length - 1) * GAP;
		const start = -span / 2;
		row.forEach((node, i) => {
			pos.set(node.id, { x: start + i * GAP, y });
		});
	}
	void widest;
	return pos;
}

// ── the divisors of 60 ──────────────────────────────────────────────────

const PRIMES = [2, 3, 5];

export function numberId(value: number): string {
	return `n${value}`;
}

export function buildNumberLattice(): LatticeGraph {
	const divisors = [1, 2, 3, 5, 4, 6, 10, 15, 12, 20, 30, 60];
	const levelOf = (v: number): number => {
		let m = v;
		let c = 0;
		for (const p of PRIMES) while (m % p === 0) { m /= p; c++; }
		return c;
	};
	const levels: { id: string; value: number }[][] = [[], [], [], [], []];
	for (const v of divisors) levels[levelOf(v)].push({ id: numberId(v), value: v });
	const pos = layoutLevels(levels);
	const nodes: NumberNode[] = divisors.map((value) => {
		const id = numberId(value);
		const p = pos.get(id)!;
		return { id, kind: 'number', value, level: levelOf(value), x: p.x, y: p.y };
	});
	const byId = new Map<string, LatticeNode>(nodes.map((n) => [n.id, n]));
	const edges: LatticeEdge[] = [];
	for (const a of divisors)
		for (const p of PRIMES) {
			const b = a * p;
			if (divisors.includes(b)) edges.push({ from: numberId(a), to: numberId(b), tag: p });
		}
	return { nodes, edges, byId, levels: groupByLevel(nodes) };
}

export function gcdNum(a: number, b: number): number {
	while (b) [a, b] = [b, a % b];
	return a;
}

export function lcmNum(a: number, b: number): number {
	return (a * b) / gcdNum(a, b);
}

// ── the simple elements of Bₙ⁺ ──────────────────────────────────────────

function permKey(s: Perm): string {
	return s.join('.');
}

export function braidId(s: Perm): string {
	return `b${permKey(s)}`;
}

function swapGen(n: number, i: number): Perm {
	const p = identityPerm(n);
	[p[i - 1], p[i]] = [p[i], p[i - 1]];
	return p;
}

export function buildBraidLattice(n: number): LatticeGraph {
	const simples = allSimples(n);
	const top = lengthSimple(delta(n));
	const levels: { id: string; perm: Perm }[][] = Array.from({ length: top + 1 }, () => []);
	for (const s of simples) levels[lengthSimple(s)].push({ id: braidId(s), perm: s });
	const pos = layoutLevels(levels);
	const nodes: BraidNode[] = simples.map((perm) => {
		const id = braidId(perm);
		const p = pos.get(id)!;
		return { id, kind: 'braid', perm, word: wordOfSimple(perm), level: lengthSimple(perm), x: p.x, y: p.y };
	});
	const byId = new Map<string, LatticeNode>(nodes.map((nd) => [nd.id, nd]));
	const edges: LatticeEdge[] = [];
	for (const s of simples) {
		const la = lengthSimple(s);
		for (let i = 1; i < n; i++) {
			const t = compose(s, swapGen(n, i));
			if (lengthSimple(t) === la + 1) edges.push({ from: braidId(s), to: braidId(t), tag: i });
		}
	}
	return { nodes, edges, byId, levels: groupByLevel(nodes) };
}

function groupByLevel(nodes: LatticeNode[]): LatticeNode[][] {
	const max = Math.max(...nodes.map((n) => n.level));
	const out: LatticeNode[][] = Array.from({ length: max + 1 }, () => []);
	for (const n of nodes) out[n.level].push(n);
	return out;
}

export function meetJoinBraid(a: Perm, b: Perm): { meet: Perm; join: Perm; aPrecedesB: boolean; bPrecedesA: boolean } {
	const meet = meetSimple(a, b);
	const join = joinSimple(a, b);
	return {
		meet,
		join,
		aPrecedesB: permKey(meet) === permKey(a),
		bPrecedesA: permKey(meet) === permKey(b)
	};
}

export { permKey };
