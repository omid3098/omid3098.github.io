import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { isListedPost } from '../lib/posts';

export async function GET(context: APIContext) {
  const posts = await getCollection('blog', isListedPost);
  const sorted = posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

  return rss({
    title: 'Omid Saadat',
    description: 'Omid Saadat writes about real-time 3D, graphics pipelines, and verifiable AI systems.',
    site: context.site!,
    items: sorted.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description || '',
      link: `/writing/${post.id}/`,
      categories: post.data.tags,
    })),
  });
}
