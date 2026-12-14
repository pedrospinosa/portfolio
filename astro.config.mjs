import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { parse } from 'yaml';

const site = 'https://pedrospinosa.dev';

// Sitemap lastmod for each post (updatedDate, else pubDate) and for /blog/ (its newest post).
// Content collections are not loaded yet when the config runs, so this reads the front matter itself.
function postDates() {
  const dir = new URL('./src/content/blog/', import.meta.url);
  const dates = new Map();
  for (const slug of readdirSync(dir)) {
    const file = readdirSync(new URL(`${slug}/`, dir)).find((f) => /^index\.mdx?$/.test(f));
    if (!file) continue;
    const text = readFileSync(new URL(`${slug}/${file}`, dir), 'utf8');
    const data = parse(text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '') ?? {};
    const date = data.updatedDate ?? data.pubDate;
    if (date) dates.set(`${site}/blog/${slug}/`, new Date(date).toISOString());
  }
  const newest = [...dates.values()].sort().at(-1);
  if (newest) dates.set(`${site}/blog/`, newest);
  return dates;
}
const lastmods = postDates();

export default defineConfig({
  site,
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [
    mdx(),
    sitemap({
      serialize(item) {
        const lastmod = lastmods.get(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  markdown: {
    shikiConfig: { theme: 'css-variables' },
  },
});
