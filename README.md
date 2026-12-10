# pedrospinosa.dev

My personal site and blog: [pedrospinosa.dev](https://pedrospinosa.dev). It is built with [Astro](https://astro.build) into static files and served by GitHub Pages.

The look follows the [dagship](https://github.com/dagship-io) website: same palette, light and dark from the system setting. Headings use [General Sans](https://www.fontshare.com/fonts/general-sans), body text Inter and code JetBrains Mono. General Sans loads from the Fontshare CDN because its license does not allow the font files in a public repo.

## Work on it

Node is pinned in `.nvmrc`.

```bash
npm ci
npm run dev           # http://localhost:4321, drafts included
npm run check         # types and templates
npm run build         # writes dist/, the site as it deploys (no drafts)
npm run build:drafts  # writes dist-drafts/, with drafts
```

## Where things are

| Path | What it is |
|---|---|
| `portfolio.yml` | Everything on the home page: profile, experience, projects, skills, education. See [docs/CONFIGURATION.md](docs/CONFIGURATION.md) |
| `src/content/blog/<slug>/index.mdx` | One folder per post, with its images beside it. The folder name is the URL: `/blog/<slug>/` |
| `src/content.config.ts` | The post front matter schema |
| `src/pages/` | Home, `/blog/`, the post page, `/rss.xml`, `/og/<slug>.png` link-preview images, 404 |
| `src/components/` | `home/` holds one file per home section; `Figure.astro` is a captioned image for posts |
| `src/styles/` | `tokens.css` and `theme.css` (copied from the dagship website), `base.css`, `prose.css` for posts |
| `src/lib/` | Loading `portfolio.yml`, listing posts, drawing link-preview images |

## Write a post

1. Create `src/content/blog/<slug>/index.mdx` (or `.md`):

   ```mdx
   ---
   title: My post
   description: One or two sentences for the post list, search results and link previews.
   pubDate: 2027-01-15
   draft: true
   tags: [Kubeflow, MLOps]
   ---
   import Figure from '../../../components/Figure.astro';
   import diagram from './diagram.png';

   Text in Markdown.

   <Figure src={diagram} alt="What the diagram shows" caption="Caption under it" />
   ```

2. `npm run dev` and open `/blog/<slug>/`. Drafts show there with a "Draft" banner.
3. To publish, set `draft: false` (or remove it) and merge to `master`. The post then shows on the home page, in `/blog/`, in `/rss.xml` and in the sitemap, with a link-preview image generated from its title.

Plain Markdown images (`![alt](./image.png)`) work too; `Figure` adds the caption and the white frame that keeps light diagrams readable in dark mode.

### Cross-posting

This site is the canonical home of every post. When importing a post into Medium, dev.to or Hashnode, set its canonical URL to `https://pedrospinosa.dev/blog/<slug>/`.

## Deploys

`.github/workflows/check.yml` checks and builds every pull request, with and without drafts. `.github/workflows/deploy.yml` builds on every push to `master` and publishes `dist/` to the `gh-pages` branch. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
