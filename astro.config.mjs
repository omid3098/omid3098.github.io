// @ts-check
import { existsSync, readFileSync } from 'node:fs';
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

const site = 'https://www.omid-saadat.com';
/** @type {Map<string, URL>} */
const writingPages = new Map();

// https://astro.build/config
export default defineConfig({
  site,
  compressHTML: true,
  redirects: { '/resume': '/career' },
  integrations: [
    svelte(),
    {
      name: 'sitemap-writing-pages',
      hooks: {
        'astro:build:done': ({ dir, assets }) => {
          writingPages.clear();
          const writingDirectory = new URL('./writing/', dir);
          const page = new URL(site);
          for (const file of [...assets.values()].flat()) {
            if (!file.href.startsWith(writingDirectory.href) || !file.pathname.endsWith('/index.html')) continue;
            // Decode the file URL once to preserve literal escapes in emitted filenames.
            page.pathname = decodeURIComponent(file.pathname.slice(dir.pathname.length - 1, -'index.html'.length));
            writingPages.set(page.pathname, file);
          }
        },
      },
    },
    sitemap({
      filter: (page) => {
        const { pathname } = new URL(page);
        if (!pathname.startsWith('/writing/')) return true;
        const file = writingPages.get(pathname.replace(/\/?$/, '/'));
        if (!file || !existsSync(file)) return false;
        const html = readFileSync(file, 'utf8');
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
