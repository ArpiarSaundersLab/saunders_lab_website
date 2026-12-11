# Saunders Lab website

Source for [arpiarsaunderslab.org](https://www.arpiarsaunderslab.org), the website of the Saunders Lab at the Vollum Institute, OHSU.

The site is built with [Astro](https://astro.build) and hosted on [Netlify](https://www.netlify.com). All content lives in plain Markdown/JSON files in this repository and can be edited through [Pages CMS](https://pagescms.org) without touching any code.

---

## Editing the site (no coding required)

1. Go to **[app.pagescms.org](https://app.pagescms.org)** and sign in.
   - **Invited by email:** sign in with the email address the invitation was sent to. No GitHub account needed. Ask the site maintainer for an invite.
   - **GitHub organization members:** sign in with your GitHub account (requires write access to the repository).
2. Open the **saunders_lab_website** repository.
3. Pick what you want to edit from the sidebar, make your changes and click **Save**.

Saving creates a commit on `main`. Netlify rebuilds the site automatically and the change is live in about a minute. If something you entered is invalid (for example a missing year on a paper), the build fails and **the live site stays on the previous version** — fix the entry and save again.

### Common tasks

| Task | Where | Notes |
| --- | --- | --- |
| Add a publication | **Publications → Add entry** | Paste the DOI without `https://doi.org/`. Authors as `Pavan K, Saunders A`. Lab members are bolded automatically. The most recent papers appear on the home page (three when there is news, otherwise four). |
| Post news | **News → Add entry** | A title, date and optional link or short text. The three most recent items appear on the home page. |
| Add a collaboration | **Collaborations → Add entry** | Listed on the Collaborations page. Logo is optional. |
| Add a data resource | **Data & Resources → Add entry** | Tick **Show on home page** to also list it on the home page. Every resource appears on the Resources page. |
| Add a lab member | **People → Add entry** | Upload a headshot (square-ish, ≥ 600 px) into the `people` folder. Write the bio in the *Bio* field. |
| Someone leaves the lab | **People → (person)** | Tick **Alumni**. *Years in lab* and *Current position* are optional. Don't delete them. |
| Update open positions | **Page: Team / Open positions** | |
| Change research text or figures | **Page: Research** | Motivating questions also appear as cards on the home page. |
| Add or remove a funder | **Page: Support** | Upload logos into the `funders` folder. |
| Change contact info or footer links | **Site settings** | |

### Images

- Upload JPG or PNG. Anything up to ~5 MB is fine — the site automatically resizes and converts images when it builds.
- Always fill in the *image description* field where there is one; it is read aloud by screen readers.
- Keep uploads organised in the existing folders: `people`, `research`, `funders`, `resources`, `site`.

---

## Development

Requires Node 24 (see `netlify.toml`).

```sh
npm install
npm run dev       # local dev server at http://localhost:4321
npm run check     # type-check Astro/TS files
npm run build     # production build into dist/
npm run preview   # serve the production build
```

### Project layout

```
.pages.yml                  Pages CMS editing forms (keep in sync with content.config.ts)
netlify.toml                Build settings and redirects from old Wix URLs
src/
  content.config.ts         Content schemas (validated at build time)
  content/
    people/                 One Markdown file per person (bio in the body)
    publications/           One file per paper
    resources/              Data portals, software, reagents
    news/                   One file per news item
    collaborations/         One file per collaboration
    pages/                  Editable text for home, research, team, support, contact
  data/site.json            Site-wide settings (name, contact, footer links)
  lib/                      Data helpers (site settings, sorting, author highlighting)
  assets/images/            All images (optimised by Astro at build time)
  components/  layouts/  pages/  styles/
public/                     Files served as-is (favicon, fonts)
```

### Adding a field

1. Add it to the schema in `src/content.config.ts` (or `src/lib/site.ts` for site settings).
2. Add the matching field to `.pages.yml` so editors can see it.
3. Use it in the relevant page/component.

### Deployment

Netlify builds every push to `main` (`npm run build`, publish `dist/`) and creates a preview URL for every pull request.

## Credits

Originally based on the [Astro Scholar](https://github.com/shravanngoswamii/astro-scholar) theme (MIT License).
