import type { APIRoute, GetStaticPaths } from 'astro';
import { getPortfolio } from '../../lib/portfolio';
import { formatDate, getPosts } from '../../lib/posts';
import { renderOg, type OgCard } from '../../lib/og';

export const getStaticPaths = (async () => {
  const { personal } = getPortfolio();
  const site: OgCard = {
    kicker: 'pedrospinosa.dev',
    title: personal.name,
    footer: personal.title,
  };
  const posts = (await getPosts()).map((post) => ({
    params: { slug: post.id },
    props: {
      card: {
        kicker: 'pedrospinosa.dev/blog',
        title: post.data.title,
        footer: `${personal.name} · ${formatDate(post.data.pubDate)}`,
      } satisfies OgCard,
    },
  }));
  return [{ params: { slug: 'default' }, props: { card: site } }, ...posts];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await renderOg((props as { card: OgCard }).card);
  return new Response(png as BodyInit, { headers: { 'Content-Type': 'image/png' } });
};
