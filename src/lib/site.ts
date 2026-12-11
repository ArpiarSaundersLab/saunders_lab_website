import { z } from 'astro/zod';
import raw from '../data/site.json';

/*
 * Site-wide settings, edited in Pages CMS under "Site settings".
 * Validated here so a bad edit fails the build instead of shipping a broken page.
 */

export const LINK_ICONS = ['github', 'addgene', 'x', 'bluesky', 'scholar', 'website'] as const;

const schema = z.object({
	name: z.string(),
	fullName: z.string(),
	description: z.string(),
	email: z.email(),
	phone: z.string().optional().default(''),
	address: z.array(z.string()),
	mapUrl: z.string().optional().default(''),
	links: z.array(
		z.object({
			label: z.string(),
			url: z.url(),
			icon: z.enum(LINK_ICONS),
		}),
	),
});

export const site = schema.parse(raw);

/** Main navigation, shared by the header (desktop + mobile) and footer. */
export const NAV = [
	{ label: 'Research', href: '/research/' },
	{ label: 'Team', href: '/team/' },
	{ label: 'Publications', href: '/publications/' },
	{ label: 'News', href: '/news/' },
	{ label: 'Collaborations', href: '/collaborations/' },
	{ label: 'Resources', href: '/resources/' },
	{ label: 'Support', href: '/support/' },
	{ label: 'Contact', href: '/contact/' },
] as const;

export const OHSU_URL = 'https://www.ohsu.edu/';
export const VOLLUM_URL = 'https://www.ohsu.edu/vollum-institute';
