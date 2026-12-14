import type { APIRoute } from 'astro';
import { getPortfolio } from '../lib/portfolio';
import { renderIconSvg } from '../lib/og';
import { initials } from '../lib/icon';

export const GET: APIRoute = async () =>
  new Response(await renderIconSvg(initials(getPortfolio().personal.name)), {
    headers: { 'Content-Type': 'image/svg+xml' },
  });
