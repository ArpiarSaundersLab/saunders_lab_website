import { type CollectionEntry, getCollection } from 'astro:content';
import { PERSON_ROLES } from '../content.config';

export type Person = CollectionEntry<'people'>;
export type Publication = CollectionEntry<'publications'>;

/** Fetch a single-page entry (home, research, …) and fail loudly if the file is missing. */
export async function getPage<C extends 'home' | 'research' | 'team' | 'support' | 'contact'>(collection: C) {
	const [entry] = await getCollection(collection);
	if (!entry) throw new Error(`Missing src/content/pages/${collection}.md`);
	return entry;
}

const byOrderThenName = (a: Person, b: Person) =>
	a.data.order - b.data.order || a.data.name.localeCompare(b.data.name);

export async function getPeople() {
	const people = await getCollection('people');
	const current = people.filter((p) => !p.data.alumni).sort(byOrderThenName);
	const alumni = people.filter((p) => p.data.alumni).sort(byOrderThenName);

	const groups = PERSON_ROLES.map((role) => ({
		role,
		members: current.filter((p) => p.data.role === role),
	})).filter((g) => g.members.length > 0);

	return { all: people, current, alumni, groups };
}

export async function getPublications() {
	const pubs = await getCollection('publications');
	return pubs.sort((a, b) => b.data.year - a.data.year || a.data.title.localeCompare(b.data.title));
}

export async function getNews() {
	const posts = await getCollection('news');
	return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getCollaborations() {
	const items = await getCollection('collaborations');
	return items.sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name));
}

/* ---------- Publication helpers ---------- */

const escapeHtml = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** "Lamya Ben Ameur" → "Ameur L" unless the person has an explicit citationName. */
function citationName(person: Person) {
	if (person.data.citationName) return person.data.citationName;
	const parts = person.data.name.trim().split(/\s+/);
	const last = parts[parts.length - 1];
	return `${last} ${parts[0][0]}`;
}

/** Returns the author list as HTML with lab members in bold. */
export function highlightAuthors(authors: string, people: Person[]) {
	let html = escapeHtml(authors);
	const names = people.map(citationName).sort((a, b) => b.length - a.length);
	for (const name of names) {
		const pattern = new RegExp(`(^|[\\s,;])(${escapeRegExp(escapeHtml(name))}[A-Z]*\\*?)(?=$|[\\s,;])`, 'g');
		html = html.replace(pattern, '$1<strong>$2</strong>');
	}
	return html;
}

export function publicationLinks(pub: Publication) {
	const { doi, url, pubmed, preprint, code } = pub.data;
	const links: { label: string; href: string }[] = [];
	if (doi) links.push({ label: 'Journal', href: `https://doi.org/${doi}` });
	else if (url) links.push({ label: 'Journal', href: url });
	if (pubmed) links.push({ label: 'PubMed', href: `https://pubmed.ncbi.nlm.nih.gov/${pubmed}/` });
	if (preprint) links.push({ label: 'Preprint', href: preprint });
	if (code) links.push({ label: 'Code', href: code });
	return links;
}

export const isPreprintOnly = (pub: Publication) => !pub.data.doi && !pub.data.url && !!pub.data.preprint;
