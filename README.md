# Personal Portfolio & Resume

My personal website and online resume, built with [Astro](https://astro.build) and deployed to GitHub Pages.

**Live site:** https://thejonnyt.github.io

## Tech Stack

- **Astro** - Modern static site generator
- **TypeScript** - Type-safe development
- **JSON** - Content management system
- **CSS** - Minimalist, clean design with dark mode support

## Quick Start

```bash
# Select the latest Node 22 patch and install dependencies
nvm install
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Content Structure

All content is managed through JSON files in `src/content/`:

- `intro/` - Personal information and bio
- `education/` - Educational background
- `experience/` - Work experience
- `projects/` - Project showcase
- `publications/` - Academic publications
- `skillsDatabase.json` - Skills and technologies
- `misc/` - Awards, certifications, speaking engagements

## Editing and exporting

Edit the English `data.json` and German `data.de.json` together. Keep record IDs, dates and bullet IDs aligned. Each page renders the same sections with its own localized text. Shared skill metadata lives in `skillsDatabase.json`.

Each copy action uses one detailed JSON export in the page language. It includes the full public work history and all rated skills. Both PDF links serve the same curated English document. The PDF generator reads the English files, the role selection flags, default bullet IDs and featured skills. Regenerate the PDFs after editing those inputs.

Everything committed here is public. Keep personal notes, private documents and role-specific overrides outside this repository.

## Verification and deployment

Install Python 3, Typst 0.14.0, Lato, Poppler (`pdftotext`) and Playwright Chromium (`npx playwright install chromium`). Run `npm run verify` to regenerate the CVs, check pagination and content, run Astro diagnostics, build both pages and exercise them in a production preview. `npm run build` alone uses the existing PDF.

Pushes to `main` run verification before publishing the site to GitHub Pages. See [AGENTS.md](./AGENTS.md) for individual commands.

## Dependency updates

Dependabot checks npm and GitHub Actions weekly. Pull requests run verification with read-only permissions. Review and merge updates after the checks pass. Only the main branch deploys.

SVGO 4.1.0 requests older selector libraries. The scoped npm overrides select patched versions of css-select and css-what. Recheck them when upgrading SVGO with `npm ls svgo css-select css-what domutils`, `npm audit` and `npm run verify`.

### Follow-up after the security upgrade

- [ ] Check the Pages deployment and remaining Dependabot alerts after GitHub rescans main.
- [ ] Confirm Dependabot security updates are enabled in repository settings under Advanced Security. This is separate from weekly version updates.
