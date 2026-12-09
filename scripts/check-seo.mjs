import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { gunzipSync } from 'node:zlib';
import { parseFrontmatter } from '@astrojs/markdown-remark';
import { slug } from 'github-slugger';
import { parse } from 'parse5';
import sax from 'sax';

const { values: options } = parseArgs({ options: {
  'report-only-links': { type: 'boolean' },
  blocklist: { type: 'string' },
} });
const dist = 'dist';
const site = new URL(`https://${readFileSync('public/CNAME', 'utf8').trim()}/`);
const xmlNamespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';
const pathFrom = (root, file) => relative(root, join(file.parentPath, file.name)).split(sep).join('/');
const files = readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter(file => file.isFile()).map(file => pathFrom(dist, file));

// Scan first so the other diagnostics cannot print values containing a blocked term.
const blocklist = options.blocklist ?? process.env.SEO_LEAK_BLOCKLIST;
if (blocklist && statSync(blocklist, { throwIfNoEntry: false })?.isFile()) {
  const normalize = value => value.normalize('NFKC').toLowerCase();
  const terms = readFileSync(blocklist, 'utf8').split(/\r?\n/).map(line => normalize(line.trim())).filter(Boolean);
  const includesTerm = value => terms.some(term => value.includes(term));
  const textFile = /\.(?:html?|xml|json|jsonld|[cm]?js|css|svg|txt|map|webmanifest)$/i;
  const leaked = files.filter(file => {
    if (includesTerm(normalize(file))) return true;
    if (!textFile.test(file)) return false;
    const raw = readFileSync(join(dist, file), 'utf8');
    // The Tangram demo packs assets as quoted gzip strings. Scan the payload instead of arbitrary base64 characters.
    const unpacked = raw.replace(/(["'`])(H4sI[A-Za-z0-9+/]{80,}={0,2})\1/g, (value, quote, encoded) => {
      try {
        return quote + gunzipSync(Buffer.from(encoded, 'base64'), { maxOutputLength: 32 * 1024 * 1024 }).toString('utf8') + quote;
      } catch {
        return value;
      }
    });
    return includesTerm(normalize(unpacked));
  });
  if (leaked.length) {
    console.error(`Confidentiality check failed in ${leaked.length} generated file(s).`);
    process.exit(1);
  }
  console.log('Confidentiality check passed.');
}

const errors = [];
function check(condition, message) {
  if (!condition) errors.push(message);
}

function readXml(file, root) {
  try {
    const parser = sax.parser(true, { strictEntities: true });
    const stack = [];
    const roots = [];
    parser.ondoctype = () => { throw new Error('Unexpected XML doctype.'); };
    parser.onopentag = ({ name, attributes }) => {
      const element = { name, attributes, children: [], value: '' };
      (stack.at(-1)?.children ?? roots).push(element);
      stack.push(element);
    };
    parser.ontext = parser.oncdata = value => {
      if (stack.length) stack.at(-1).value += value;
    };
    parser.onclosetag = () => stack.pop();
    parser.write(readFileSync(join(dist, file), 'utf8')).close();
    if (roots.length === 1 && roots[0].name === root) return roots[0];
  } catch {
    // XML parsers can include content in errors. Report only the file and expected root.
  }
  errors.push(`${file}: expected valid <${root}> XML.`);
  return { children: [], attributes: {} };
}

const children = (node, name) => node?.children.filter(child => child.name === name) ?? [];
const value = (node, name) => children(node, name)[0]?.value.trim();
const sitemapIndex = readXml('sitemap-index.xml', 'sitemapindex');
const sitemapFiles = children(sitemapIndex, 'sitemap').map(item => value(item, 'loc'));
check(sitemapIndex.attributes.xmlns === xmlNamespace && sitemapFiles.includes(new URL('sitemap-0.xml', site).href),
  'sitemap-index.xml: missing the sitemap namespace or sitemap-0.xml.');
const sitemap = new Map();
for (const loc of sitemapFiles) {
  const file = typeof loc === 'string' && loc.startsWith(site.href) ? loc.slice(site.href.length) : '';
  if (!/^sitemap-\d+\.xml$/.test(file)) {
    errors.push('sitemap-index.xml: expected a sitemap on the canonical origin.');
    continue;
  }
  const urlset = readXml(file, 'urlset');
  const entries = children(urlset, 'url');
  check(urlset.attributes.xmlns === xmlNamespace && entries.length, `${file}: expected a nonempty sitemap.`);
  for (const entry of entries) {
    const href = value(entry, 'loc');
    check(typeof href === 'string' && !sitemap.has(href), `${file}: missing or duplicate URL.`);
    sitemap.set(href, value(entry, 'lastmod'));
  }
}

const rss = readXml('rss.xml', 'rss');
const [channel] = children(rss, 'channel');
const items = children(channel, 'item');
const feed = new Set();
check(rss.attributes.version === '2.0' && value(channel, 'link') === site.href && items.length,
  'rss.xml: expected a nonempty RSS 2.0 channel on the canonical origin.');
for (const item of items) {
  const href = value(item, 'link');
  check(typeof href === 'string' && !feed.has(href), 'rss.xml: missing or duplicate item link.');
  check(sitemap.has(href), `rss.xml: ${href} is absent from the sitemap.`);
  feed.add(href);
}

const blog = 'src/content/blog';
const postUrl = id => new URL(`/writing/${id}/`, site).href;
const posts = new Map();
for (const file of readdirSync(blog, { recursive: true, withFileTypes: true })) {
  if (!file.isFile() || !file.name.endsWith('.md')) continue;
  const { frontmatter } = parseFrontmatter(readFileSync(join(file.parentPath, file.name), 'utf8'));
  const defaultId = pathFrom(blog, file).slice(0, -3).split('/').map(segment => slug(segment)).join('/').replace(/\/index$/, '');
  posts.set(postUrl(frontmatter.slug ?? defaultId), frontmatter);
}

for (const id of [
  'hello', 'simple-timecapsule-email', 'playing-steam-windows-games-on-macbook-m2',
  'ai-explained-simply', 'ai-explained-simply-02', 'tangram-impostors', 'tangram-impostors-fa',
]) check(posts.get(postUrl(id))?.noindex === true, `/writing/${id}/: missing noindex frontmatter.`);

const indexable = post => post && !post.draft && !post.unlisted && !post.noindex;
const attr = (node, name) => node?.attrs?.find(item => item.name === name)?.value;
const text = node => {
  if (!node || ['script', 'style', 'template', 'footer'].includes(node.tagName)) return '';
  return node.value ?? node.childNodes?.map(text).join('') ?? '';
};
function* elements(node, tag) {
  if (node.tagName === tag) yield node;
  for (const child of node.childNodes ?? []) yield* elements(child, tag);
}

const seenTitles = new Set();
const seenDescriptions = new Set();
const pages = new Map();
const badLinks = new Map();
const person = new URL('#person', site).href;
const personProfiles = [
  'https://github.com/omid3098',
  'https://www.linkedin.com/in/omidsaadat/',
  'https://x.com/omid3098',
  'https://adplist.org/mentors/omid-saadat',
];
const website = new URL('#website', site).href;
const errorPage = new URL('404.html', site).href;
const resumePage = new URL('resume/', site).href;

for (const file of files.filter(file => file.endsWith('.html') && !existsSync(join('public', file)))) {
  const href = new URL(file.replace(/(^|\/)index\.html$/, '$1'), site).href;
  const document = parse(readFileSync(join(dist, file), 'utf8'));
  const html = document.childNodes.find(node => node.tagName === 'html');
  const head = html.childNodes.find(node => node.tagName === 'head').childNodes;
  const meta = head.filter(node => node.tagName === 'meta');
  const links = head.filter(node => node.tagName === 'link');
  const canonical = links.filter(node => attr(node, 'rel') === 'canonical');
  const ogUrl = meta.filter(node => attr(node, 'property') === 'og:url');
  const noindex = meta.some(node => attr(node, 'name')?.toLowerCase() === 'robots'
    && /(?:^|[\s,])noindex(?:$|[\s,])/i.test(attr(node, 'content') ?? ''));
  const ignored = attr(html, 'data-pagefind-ignore') === 'all';

  if (href === resumePage) {
    const redirect = meta.find(node => attr(node, 'http-equiv')?.toLowerCase() === 'refresh');
    check(/;\s*url=\/career\/$/i.test(attr(redirect, 'content') ?? ''), `${file}: expected a redirect to /career/.`);
    continue;
  }

  const post = posts.get(href);
  const lang = attr(html, 'lang');
  const inSitemap = !noindex && !ignored && href !== errorPage;
  pages.set(href, { inSitemap });
  check(text(elements(html, 'main').next().value).trim(), `${file}: main content has no text.`);
  if (href === errorPage) {
    check(noindex && ignored && !canonical.length && !ogUrl.length, `${file}: expected noindex, Pagefind exclusion and no canonical URL.`);
  } else {
    check(canonical.length === 1 && attr(canonical[0], 'href') === href, `${file}: canonical URL must match ${href}.`);
    check(ogUrl.length === 1 && attr(ogUrl[0], 'content') === href, `${file}: og:url must match the canonical.`);
  }
  if (post?.noindex) check(noindex && ignored, `${file}: expected robots noindex and Pagefind exclusion.`);
  if (post) check(inSitemap === Boolean(indexable(post)), `${file}: the page's indexing metadata disagrees with its frontmatter.`);
  check(sitemap.has(href) === inSitemap, `${file}: sitemap membership disagrees with the page's indexing metadata.`);

  const graph = [];
  for (const script of head.filter(node => attr(node, 'type') === 'application/ld+json')) {
    try {
      const data = JSON.parse(script.childNodes.map(node => node.value).join(''));
      if (Array.isArray(data['@graph'])) graph.push(...data['@graph']);
    } catch {
      errors.push(`${file}: invalid JSON-LD.`);
    }
  }
  const personNode = graph.find(node => node?.['@type'] === 'Person' && node['@id'] === person);
  check(personNode, `${file}: JSON-LD is missing the site's #person.`);
  check(Array.isArray(personNode?.sameAs) && personNode.sameAs.length === personProfiles.length
    && personProfiles.every(profile => personNode.sameAs.includes(profile)),
  `${file}: #person must have exactly the four verified profiles.`);
  check(graph.some(node => node?.['@type'] === 'WebSite' && node['@id'] === website), `${file}: JSON-LD is missing the site's #website.`);
  if (href === new URL('about/', site).href) {
    check(graph.some(node => node?.['@type'] === 'ProfilePage' && node.mainEntity?.['@id'] === person), `${file}: missing ProfilePage for #person.`);
  }

  const alternates = links.filter(node => attr(node, 'rel') === 'alternate' && attr(node, 'hreflang'));
  if (post) {
    const counterpartHref = postUrl(post.translation ?? '');
    const counterpart = posts.get(counterpartHref);
    const otherLang = counterpart?.lang ?? 'en';
    const paired = indexable(post) && indexable(counterpart) && otherLang !== lang && postUrl(counterpart.translation) === href;
    const expected = paired
      ? new Map([[lang, href], [otherLang, counterpartHref], ['x-default', lang === 'en' ? href : counterpartHref]])
      : new Map();
    check(alternates.length === expected.size && new Set(alternates.map(link => attr(link, 'hreflang'))).size === expected.size
      && alternates.every(link => expected.get(attr(link, 'hreflang')) === attr(link, 'href')),
    `${file}: hreflang must include the reciprocal translation, self and English x-default for an indexable pair.`);

    const date = new Date(post.date).toISOString();
    const modified = new Date(post.updatedDate ?? post.date).toISOString();
    const article = graph.find(node => node?.['@type'] === 'BlogPosting');
    check(lang === (post.lang ?? 'en') && article?.inLanguage === lang && article?.url === href
      && article.datePublished === date && article.dateModified === modified && article.author?.['@id'] === person,
    `${file}: BlogPosting language, URL, dates or author disagree with the post.`);
    if (post.repoUrl) {
      check(graph.some(node => node?.['@type'] === 'SoftwareSourceCode' && node.codeRepository === post.repoUrl), `${file}: missing SoftwareSourceCode for the repository.`);
    }
    if (inSitemap) check(sitemap.get(href) === modified, `${file}: sitemap lastmod must match the post's update or publication date.`);
    check(feed.has(href) === Boolean(indexable(post) && (!post.translation || lang === 'en')), `${file}: RSS membership disagrees with the post.`);
  } else {
    check(!sitemap.get(href), `${file}: static pages must not invent a lastmod date.`);
  }

  if (inSitemap) {
    const title = text(head.find(node => node.tagName === 'title')).trim();
    const description = attr(meta.find(node => attr(node, 'name') === 'description'), 'content')?.trim();
    check(title && !seenTitles.has(title), `${file}: missing or duplicate title.`);
    check(description && !seenDescriptions.has(description), `${file}: missing or duplicate description.`);
    seenTitles.add(title);
    seenDescriptions.add(description);
  }

  for (const anchor of elements(html, 'a')) {
    const link = attr(anchor, 'href');
    if (!link || !URL.canParse(link, href)) continue;
    const target = new URL(link, href);
    const local = target.hostname.replace(/^www\./, '') === site.hostname.replace(/^www\./, '');
    if (local && /^https?:$/.test(target.protocol) && !target.pathname.endsWith('/') && !extname(target.pathname)) {
      if (!badLinks.has(link)) badLinks.set(link, file);
    }
  }
}

check(pages.has(errorPage), 'Missing generated 404.html.');
check(files.includes('resume/index.html'), 'Missing generated /resume/ redirect.');
for (const [href, post] of posts) {
  check(pages.has(href) === !post.draft, `${href}: unexpected publication state.`);
}
for (const href of sitemap.keys()) {
  check(pages.get(href)?.inSitemap, `Sitemap URL ${href} does not match an indexable generated page.`);
}

for (const [link, file] of badLinks) {
  const message = `${file}: ${link} needs a trailing slash.`;
  if (options['report-only-links']) console.warn(message);
  else errors.push(message);
}

if (errors.length) {
  console.error('SEO check failed:\n- ' + errors.join('\n- '));
  process.exitCode = 1;
} else {
  console.log(`SEO check passed (${sitemap.size} sitemap URLs, ${feed.size} RSS items).`);
}
