import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPortfolio } from '../lib/portfolio';
import { getPosts, postUrl } from '../lib/posts';

export async function GET(context: APIContext) {
  const { personal } = getPortfolio();
  const posts = await getPosts();
  return rss({
    title: `${personal.name}: blog`,
    description: 'Notes on ML platforms, Kubeflow, Kubernetes and the things I build at home.',
    site: context.site!,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      // Front-matter dates are UTC midnight; noon keeps the same calendar day in readers from UTC-11 to UTC+11.
      pubDate: new Date(post.data.pubDate.getTime() + 12 * 60 * 60 * 1000),
      categories: post.data.tags,
      link: postUrl(post),
    })),
    customData: '<language>en</language>',
  });
}
