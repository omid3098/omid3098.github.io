import { getCollection, type CollectionEntry } from 'astro:content';
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

export interface ContentItem {
  tag: string;
  title: string;
  description: string;
  meta: string;
  image: string;
  order: number;
  date: Date;
  href: string;
}

const imageImports = import.meta.glob<{ default: ImageMetadata }>(
  '../../public/assets/img/**/*.{png,jpg,jpeg}'
);

export async function resolveImage(imagePath: string, width = 800) {
  if (!imagePath || imagePath.endsWith('.gif')) return imagePath;
  const srcPath = imagePath.replace('/assets/img/', '../../public/assets/img/');
  const loader = imageImports[srcPath];
  if (!loader) return imagePath;
  const mod = await loader();
  const optimized = await getImage({ src: mod.default, width, format: 'webp' });
  return optimized.src;
}

export function isListedPost({ data }: CollectionEntry<'blog'>) {
  return !data.draft && !data.unlisted && !(data.translation && data.lang !== 'en');
}

export async function getSortedPosts(): Promise<ContentItem[]> {
  const posts = await getCollection('blog', isListedPost);

  const sortedItems = posts
    .map((post) => ({
      tag: post.data.tags?.[0] || 'post',
      title: post.data.title,
      description: post.data.description || '',
      meta: post.data.meta || String(post.data.date.getFullYear()),
      image: post.data.image || '',
      order: post.data.order || 0,
      date: post.data.date,
      href: `/writing/${post.id}${post.id === 'tangram-impostors-v3' ? '/' : ''}`,
    }))
    .sort((a, b) => b.date.getTime() - a.date.getTime());

  return Promise.all(
    sortedItems.map(async (item) => ({
      ...item,
      image: await resolveImage(item.image),
    }))
  );
}
