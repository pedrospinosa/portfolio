import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

// Link-preview images (1200x630), drawn at build time in the site's palette.
const font = (pkg: string, file: string) =>
  readFileSync(join(process.cwd(), 'node_modules', '@fontsource', pkg, 'files', file));

const fonts = [
  { name: 'Inter', data: font('inter', 'inter-latin-400-normal.woff'), weight: 400 as const },
  { name: 'Inter', data: font('inter', 'inter-latin-500-normal.woff'), weight: 500 as const },
  { name: 'Inter', data: font('inter', 'inter-latin-700-normal.woff'), weight: 700 as const },
];

type Node = { type: string; props: { style?: Record<string, unknown>; children?: unknown } };
const el = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style, children },
});

export interface OgCard {
  kicker: string;
  title: string;
  footer: string;
}

export async function renderOg({ kicker, title, footer }: OgCard): Promise<Uint8Array> {
  const titleSize = title.length > 70 ? 56 : title.length > 40 ? 66 : 78;
  const tree = el(
    'div',
    {
      width: 1200,
      height: 630,
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '72px 80px',
      background: 'linear-gradient(135deg, #0B1020 0%, #121831 60%, #16224A 100%)',
      color: '#E7EAF3',
      fontFamily: 'Inter',
      borderLeft: '14px solid #3D86F2',
    },
    [
      el('div', { fontSize: 28, fontWeight: 500, color: '#8AB4FF', letterSpacing: 1 }, kicker),
      el(
        'div',
        { fontWeight: 700, letterSpacing: -1, fontSize: titleSize, lineHeight: 1.1, color: '#FFFFFF' },
        title,
      ),
      el('div', { fontSize: 28, color: '#A6AEC7' }, footer),
    ],
  );
  const svg = await satori(tree as never, { width: 1200, height: 630, fonts });
  return new Resvg(svg).render().asPng();
}

/** The site icon: the owner's initials on the night background, as SVG with the letters drawn as paths. */
export async function renderIconSvg(initials: string, radius = 14): Promise<string> {
  const size = 64;
  const tree = el(
    'div',
    {
      width: size,
      height: size,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius,
      background: 'linear-gradient(135deg, #0B1020 0%, #16224A 100%)',
      color: '#8AB4FF',
      fontFamily: 'Inter',
      fontWeight: 700,
      fontSize: 30,
      letterSpacing: -1,
    },
    initials,
  );
  return satori(tree as never, { width: size, height: size, fonts });
}

/** The icon as a square PNG, for apple-touch-icon. iOS rounds the corners itself, so they stay square here. */
export async function renderIconPng(initials: string, size: number): Promise<Uint8Array> {
  const svg = await renderIconSvg(initials, 0);
  return new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
}
