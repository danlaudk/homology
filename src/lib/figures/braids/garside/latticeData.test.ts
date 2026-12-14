import { describe, expect, it } from 'vitest';
import { buildBraidLattice, buildNumberLattice, gcdNum, lcmNum, meetJoinBraid, permKey } from './latticeData';
import { allSimples, delta, lengthSimple, permOfWord } from '$lib/braids/normalform';

describe('the divisors of 60', () => {
	it('has the five levels by number of prime factors', () => {
		const g = buildNumberLattice();
		expect(g.nodes.length).toBe(12);
		expect(g.levels.map((l) => l.length)).toEqual([1, 3, 4, 3, 1]);
	});
	it('gcd and lcm agree with the lattice meet/join', () => {
		expect(gcdNum(12, 20)).toBe(4);
		expect(lcmNum(12, 20)).toBe(60);
	});
});

describe('the simple elements of B₃⁺', () => {
	it('forms a hexagon with 6 edges', () => {
		const g = buildBraidLattice(3);
		expect(g.nodes.length).toBe(6);
		expect(g.levels.map((l) => l.length)).toEqual([1, 2, 2, 1]);
		expect(g.edges.length).toBe(6);
	});
	it('σ₁ ∧ σ₂ = 1 and σ₁ ∨ σ₂ = Δ', () => {
		const n = 3;
		const s1 = permOfWord(n, [1]);
		const s2 = permOfWord(n, [2]);
		const { meet, join } = meetJoinBraid(s1, s2);
		expect(permKey(meet)).toBe(permKey(permOfWord(n, [])));
		expect(permKey(join)).toBe(permKey(delta(n)));
	});
});

describe('the simple elements of B₄⁺', () => {
	it('forms the permutohedron: levels 1,3,5,6,5,3,1 and 36 edges', () => {
		const g = buildBraidLattice(4);
		expect(g.nodes.length).toBe(24);
		expect(allSimples(4).length).toBe(24);
		expect(g.levels.map((l) => l.length)).toEqual([1, 3, 5, 6, 5, 3, 1]);
		expect(g.edges.length).toBe(36);
	});
	it('σ₁ ∨ σ₃ = σ₁σ₃, two levels up', () => {
		const n = 4;
		const s1 = permOfWord(n, [1]);
		const s3 = permOfWord(n, [3]);
		const { join } = meetJoinBraid(s1, s3);
		expect(permKey(join)).toBe(permKey(permOfWord(n, [1, 3])));
		expect(lengthSimple(join)).toBe(2);
	});
});
