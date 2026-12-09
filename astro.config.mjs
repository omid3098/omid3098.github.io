// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import { parse } from 'parse5';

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
/** @type {Map<string, { lastmod?: string }>} */
const sitemapPages = new Map();

/** @param {string} url */
const sitemapPath = (url) => new URL(url).pathname.replace(/\/?$/, '/');

// https://astro.build/config
export default defineConfig({
  site,
  compressHTML: true,
  redirects: { '/resume': '/career/' },
  integrations: [
    svelte(),
    {
      name: 'sitemap-rendered-pages',
      hooks: {
        'astro:build:done': ({ dir, assets }) => {
          // This hook runs before @astrojs/sitemap's build:done hook.
          sitemapPages.clear();
          const page = new URL(site);
          for (const file of [...assets.values()].flat()) {
            if (!file.href.startsWith(dir.href) || !file.pathname.endsWith('/index.html')) continue;
            // Decode the file URL once to preserve literal escapes in emitted filenames.
            page.pathname = decodeURIComponent(file.pathname.slice(dir.pathname.length - 1, -'index.html'.length));
            if (page.pathname === '/resume/') continue;

            const html = parse(readFileSync(file, 'utf8')).childNodes.find(node => 'tagName' in node && node.tagName === 'html');
            if (!html || !('attrs' in html) || html.attrs.some(attr => attr.name === 'data-pagefind-ignore' && attr.value === 'all')) continue;

            const head = html.childNodes.find(node => 'tagName' in node && node.tagName === 'head');
            if (!head || !('childNodes' in head)) continue;
            const metadata = new Map();
            let noindex = false;
            for (const node of head.childNodes) {
              if (!('tagName' in node) || node.tagName !== 'meta') continue;
              const content = node.attrs.find(attr => attr.name === 'content')?.value;
              const name = node.attrs.find(attr => attr.name === 'name')?.value.toLowerCase();
              const property = node.attrs.find(attr => attr.name === 'property')?.value;
              if (name === 'robots' && /(?:^|[\s,])noindex(?:$|[\s,])/i.test(content ?? '')) noindex = true;
              if (property) metadata.set(property, content);
            }
            if (noindex) continue;

            const lastmod = metadata.get('article:modified_time') ?? metadata.get('article:published_time');
            sitemapPages.set(page.pathname, { lastmod });
          }
        },
      },
    },
    sitemap({
      filter: (url) => sitemapPages.has(sitemapPath(url)),
      serialize: (item) => ({
        ...item,
        url: new URL(sitemapPath(item.url), site).href,
        lastmod: sitemapPages.get(sitemapPath(item.url))?.lastmod,
      }),
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
    },
    processor: unified({ rehypePlugins: [rehypeLazyImages] }),
  },
});
