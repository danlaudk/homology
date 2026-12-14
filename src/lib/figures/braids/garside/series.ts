// The three pages of the reading notes on §4 of González-Meneses, "Basic
// results on braid groups": their slugs, titles and the pages of the paper
// each one covers. The layout in src/routes/braids/garside/ reads this.

export interface SeriesPage {
	slug: string;
	num: number;
	title: string;
	subtitle: string;
	covers: string;
	minutes: number;
}

export const SERIES_ROOT = '/braids/garside/';

export const seriesPages: SeriesPage[] = [
	{
		slug: 'braids-and-generators',
		num: 1,
		title: 'Braids and Their Generators',
		subtitle: 'What a braid is, the generators σᵢ, and Artin’s two relations',
		covers: 'Excerpts from §1, §1.1–1.3, §1.5 and the presentation (3.1)',
		minutes: 25
	},
	{
		slug: 'garside-structure',
		num: 2,
		title: 'The Garside Structure',
		subtitle: 'Positive braids, prefixes, greatest common divisors, the half twist Δ, and normal forms',
		covers: '§4 and §4.1, pp. 41–44, in full',
		minutes: 70
	},
	{
		slug: 'consequences',
		num: 3,
		title: 'What the Structure Buys',
		subtitle: 'No torsion, the centre, the conjugacy problem, and software',
		covers: '§4.2–4.5, pp. 44–47, in full',
		minutes: 55
	}
];

export const pagePath = (p: SeriesPage): string => `${SERIES_ROOT}${p.slug}/`;
