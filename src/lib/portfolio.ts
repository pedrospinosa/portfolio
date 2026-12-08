import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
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

let cached: Portfolio | undefined;

export function getPortfolio(): Portfolio {
  if (!cached) {
    const raw = parse(readFileSync(join(process.cwd(), 'portfolio.yml'), 'utf8'));
    const data = schema.parse(raw);
    cached = { ...data, skills: sortSkillGroups(data.skills) };
  }
  return cached;
}
