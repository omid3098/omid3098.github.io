// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';

import svelte from '@astrojs/svelte';
import sitemap from '@astrojs/sitemap';

function rehypeLazyImages() {
  /** @param {import('hast').Root} tree */
  return (tree) => {
    /** @param {import('hast').Root | import('hast').Element} node */
    function visit(node) {
      if (node.type === 'element' && node.tagName === 'img') {
        node.properties.loading = 'lazy';
        node.properties.decoding = 'async';
      }
      if ('children' in node) node.children.forEach(/** @type {any} */ (visit));
    }
    visit(tree);
  };
}

/** @type {URL} */
let buildDirectory;

// https://astro.build/config
export default defineConfig({
  site: 'https://www.omid-saadat.com',
  compressHTML: true,
  redirects: { '/resume': '/career' },
  integrations: [
    svelte(),
    {
      name: 'sitemap-build-directory',
      hooks: {
        'astro:build:done': ({ dir }) => { buildDirectory = dir; },
      },
    },
    sitemap({
      filter: (page) => {
        const { pathname } = new URL(page);
        if (!pathname.startsWith('/writing/')) return true;
        const html = readFileSync(new URL(`.${pathname.replace(/\/?$/, '/')}index.html`, buildDirectory), 'utf8');
        // Use the rendered page so the filter follows the collection's actual slugs.
        return !/<html\b[^>]*\bdata-pagefind-ignore="all"/.test(html);
      },
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
    },
    processor: unified({ rehypePlugins: [rehypeLazyImages] }),
  },
});
