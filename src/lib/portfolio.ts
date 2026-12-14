import { parse } from 'yaml';
// ?raw makes Vite track the file, so the dev server reloads when portfolio.yml changes.
import source from '../../portfolio.yml?raw';
import { z } from 'astro/zod';

const skillGroup = z.object({
  category: z.string().min(1),
  priority: z.number().int().optional(),
  values: z.array(z.string().min(1)).min(1),
});

const schema = z.object({
  personal: z.object({
    name: z.string(),
    title: z.string(),
    location: z.string(),
    summary: z.string(),
    email: z.string(),
    linkedin: z.string(),
    github: z.string(),
    profile: z.string(),
  }),
  experience: z
    .array(
      z.object({
        company: z.string(),
        position: z.string(),
        duration: z.string(),
        location: z.string(),
        period: z.string(),
        achievements: z.array(z.string()),
      }),
    )
    .default([]),
  education: z
    .array(
      z.object({
        institution: z.string(),
        degree: z.string(),
        period: z.string(),
        location: z.string(),
      }),
    )
    .default([]),
  skills: z.array(skillGroup).default([]),
  certifications: z.array(z.object({ name: z.string(), issuer: z.string() })).default([]),
  projects: z
    .array(
      z.object({
        name: z.string(),
        description: z.string(),
        tags: z.array(z.string()),
        website: z.string().optional(),
        github: z.string().optional(),
        pypi: z.string().optional(),
        image: z.string().optional(),
        badges: z.array(z.object({ alt: z.string(), image: z.string(), url: z.string() })).default([]),
        'info-tags': z
          .array(
            z.object({
              value: z.string(),
              color: z.enum(['neutral', 'warn', 'info']).default('neutral'),
            }),
          )
          .default([]),
      }),
    )
    .default([]),
});

export type Portfolio = z.infer<typeof schema>;
export type SkillGroup = z.infer<typeof skillGroup>;

/** Categories with a priority come first (lowest first), then larger groups, then by name. */
export function sortSkillGroups(groups: SkillGroup[]): SkillGroup[] {
  return [...groups]
    .sort(
      (a, b) =>
        (a.priority ?? Infinity) - (b.priority ?? Infinity) ||
        b.values.length - a.values.length ||
        a.category.localeCompare(b.category),
    )
    .map((g) => ({
      ...g,
      values: [...g.values].sort((x, y) => x.toLowerCase().localeCompare(y.toLowerCase())),
    }));
}

/** Prefix https:// to the bare hosts portfolio.yml uses (github.com/..., linkedin.com/...). */
export const href = (url: string) => (/^https?:\/\//.test(url) ? url : `https://${url}`);

const data = schema.parse(parse(source));
const portfolio: Portfolio = { ...data, skills: sortSkillGroups(data.skills) };

export function getPortfolio(): Portfolio {
  return portfolio;
}

/** The site owner as a schema.org Person, for JSON-LD. */
export function personSchema(site: URL) {
  const { personal } = getPortfolio();
  return {
    '@type': 'Person',
    '@id': new URL('/#person', site).href,
    name: personal.name,
    url: site.href,
    image: href(personal.profile),
    sameAs: [href(personal.github), href(personal.linkedin)],
  };
}
