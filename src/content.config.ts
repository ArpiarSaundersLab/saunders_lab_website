import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/*
 * Content schemas.
 *
 * Every field here has a matching field in `.pages.yml` (the Pages CMS config).
 * If you add or rename a field, update both files.
 *
 * Optional fields accept empty strings / null because the CMS writes those
 * when a field is cleared; they are normalised to `undefined`.
 */

const blankToUndefined = (v: unknown) => (v === '' || v === null ? undefined : v);

// Numbers are accepted too, e.g. a PubMed ID saved without quotes.
const text = () =>
	z.preprocess(
		(v) => (typeof v === 'number' ? String(v) : blankToUndefined(v)),
		z.string().trim().optional(),
	);
/**
 * Adds "https://" when an editor types a web address without it
 * (e.g. "www.linkedin.com/in/someone"), so the link doesn't point at a page on this site.
 */
export const normalizeUrl = (v: string) => {
	const s = v.trim();
	if (s.startsWith('//')) return `https:${s}`;
	if (/^(https?:|mailto:|tel:|\/|#)/i.test(s)) return s;
	return `https://${s}`;
};
// An optional web address.
const link = () =>
	z.preprocess(
		(v) => (typeof v === 'string' && v.trim() ? normalizeUrl(v) : blankToUndefined(v)),
		z.string().optional(),
	);

const optionalImage = (image: SchemaContext['image']) => z.preprocess(blankToUndefined, image().optional());
const list = <T extends z.ZodTypeAny>(item: T) =>
	z.preprocess((v) => (v == null ? [] : v), z.array(item));

/* ---------- Collections (one file per entry) ---------- */

export const PERSON_ROLES = [
	'Principal Investigator',
	'Postdoc',
	'Graduate Student',
	'Research Staff',
	'Undergraduate',
] as const;

const people = defineCollection({
	loader: glob({ base: './src/content/people', pattern: '*.md' }),
	schema: ({ image }) =>
		z.object({
			name: z.string(),
			role: z.enum(PERSON_ROLES),
			/** Shown under the name, e.g. "MD/PhD Student" or "Assistant Scientist". */
			title: text(),
			/** Degree line, e.g. "B.S. Biology, Whitman College". */
			education: text(),
			pronouns: text(),
			photo: optionalImage(image),
			alumni: z.boolean().default(false),
			/** Years in the lab, e.g. "2022–2024". Shown for alumni. */
			years: text(),
			/** Where alumni went next, e.g. "PhD Student, University of Washington". */
			currentPosition: text(),
			/** Lower numbers are listed first within a group. */
			order: z.coerce.number().default(100),
			/**
			 * How the name appears in author lists, e.g. "Ben Ameur L".
			 * Only needed when it isn't "<last name> <first initial>".
			 */
			citationName: text(),
			email: text(),
			website: link(),
			scholar: link(),
			orcid: link(),
			github: link(),
			cv: link(),
		}),
});

const publications = defineCollection({
	loader: glob({ base: './src/content/publications', pattern: '*.md' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			/** Author list exactly as it should appear, e.g. "Pavan K, Saunders A". */
			authors: z.string(),
			journal: z.string(),
			year: z.preprocess(
				(v) => (v === '' || v == null ? undefined : Number(v)),
				z.number({ error: 'Year is required (e.g. 2025)' }).int(),
			),
			/** e.g. "44(9):116212". */
			citation: text(),
			doi: text(),
			/** Link to the article on the journal's site (used if there is no DOI). */
			url: link(),
			pubmed: text(),
			/** bioRxiv / medRxiv link. If this is the only link, the paper is shown as a preprint. */
			preprint: link(),
			code: link(),
			image: optionalImage(image),
		}),
});

export const RESOURCE_CATEGORIES = ['Data portal', 'Software', 'Reagents', 'Code'] as const;

const resources = defineCollection({
	loader: glob({ base: './src/content/resources', pattern: '*.md' }),
	schema: ({ image }) =>
		z.object({
			name: z.string(),
			/** One-line description shown on cards. */
			summary: z.string(),
			url: z.string().trim().transform(normalizeUrl),
			category: z.enum(RESOURCE_CATEGORIES),
			/** Associated paper, e.g. "Saunders, Macosko et al. 2018, Cell". */
			reference: text(),
			/** e.g. "Developed in the McCarroll Lab". */
			credit: text(),
			image: optionalImage(image),
			imageAlt: text(),
			/** Show this resource in the "Data & resources" strip on the home page. */
			homepage: z.boolean().default(false),
			order: z.coerce.number().default(100),
		}),
});

const news = defineCollection({
	loader: glob({ base: './src/content/news', pattern: '*.md' }),
	schema: z.object({
		title: z.string(),
		date: z.coerce.date(),
		/** Optional link, e.g. to a paper or press release. */
		link: link(),
	}),
});

const collaborations = defineCollection({
	loader: glob({ base: './src/content/collaborations', pattern: '*.md' }),
	schema: ({ image }) =>
		z.object({
			/** Collaborator or lab name, e.g. "McCarroll Lab". */
			name: z.string(),
			institution: text(),
			url: link(),
			logo: optionalImage(image),
			order: z.coerce.number().default(100),
		}),
});

/* ---------- Single pages (one file each in src/content/pages/) ---------- */

const page = (file: string) => glob({ base: './src/content/pages', pattern: file });

const home = defineCollection({
	loader: page('home.md'),
	schema: ({ image }) =>
		z.object({
			heading: z.string(),
			tagline: z.string(),
			heroImage: optionalImage(image),
			heroImageAlt: text(),
		}),
});

const research = defineCollection({
	loader: page('research.md'),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			intro: z.string(),
			questions: list(
				z.object({
					question: z.string(),
					image: optionalImage(image),
					imageAlt: text(),
				}),
			),
			approaches: list(z.object({ label: z.string(), text: z.string() })),
			sections: list(
				z.object({
					heading: z.string(),
					text: text(),
					points: list(z.string()),
					image: optionalImage(image),
					imageAlt: text(),
					caption: text(),
				}),
			),
		}),
});

const team = defineCollection({
	loader: page('team.md'),
	schema: z.object({
		title: z.string(),
		intro: text(),
	}),
});

const funder = (image: SchemaContext['image']) =>
	z.object({
		name: z.string(),
		url: link(),
		logo: optionalImage(image),
	});

const support = defineCollection({
	loader: page('support.md'),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			intro: text(),
			current: list(funder(image)),
			prior: list(funder(image)),
		}),
});

const contact = defineCollection({
	loader: page('contact.md'),
	schema: z.object({
		title: z.string(),
	}),
});

export const collections = {
	people,
	publications,
	resources,
	news,
	collaborations,
	home,
	research,
	team,
	support,
	contact,
};
