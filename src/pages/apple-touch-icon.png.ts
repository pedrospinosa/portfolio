import type { APIRoute } from 'astro';
import { getPortfolio } from '../lib/portfolio';
import { renderIconPng } from '../lib/og';
import { initials } from '../lib/icon';

export const GET: APIRoute = async () =>
  new Response((await renderIconPng(initials(getPortfolio().personal.name), 180)) as BodyInit, {
    headers: { 'Content-Type': 'image/png' },
  });
