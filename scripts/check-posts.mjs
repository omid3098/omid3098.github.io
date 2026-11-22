// Fails the build when a new post has too few pictures for its length, or uses em/en dashes as punctuation.
// Omid (2026-11-12, again 2026-11-17): a post needs a picture after every few paragraphs;
// step diagrams (<ol class="flow">), tables and code do not count as pictures.
// Omid (2026-11-22): never use em dashes (—) in blog posts.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DIR = process.argv[2] || 'src/content/blog';
const FROM = '2026-11-12'; // posts before this date were written before the rule
// The published agent-prompt-injection post (2026-11-13, 2 pictures for about 450 words) passes.
const WORDS_PER_PICTURE = 250;

const pictureRes = [
  /!\[[^\]]*\]\([^)]+\)/g, // markdown image
  /<img\b/g,
  /<video\b/g,
  /class="twitter-tweet"/g, // embedded X post
  /class="compare"/g, // before/after bar
];

const failures = [];
for (const name of readdirSync(DIR).filter((f) => f.endsWith('.md'))) {
  // Windows checkouts have CRLF line ends; without this the front matter is missed and the post skipped.
  const text = readFileSync(join(DIR, name), 'utf8').replace(/\r\n/g, '\n');
  const fm = text.match(/^---\n([\s\S]*?)\n---/);
  const front = fm ? fm[1] : '';
  const date = (front.match(/^date:\s*(\S+)/m) || [])[1] || '';
  if (!date) { failures.push(`${name}: no date found in the front matter, so the post checks cannot run.`); continue; }
  if (date < FROM || /^draft:\s*true/m.test(front)) continue;

  const body = fm ? text.slice(fm[0].length) : text;
  const pictures = pictureRes.reduce((n, re) => n + (body.match(re) || []).length, 0);
  const prose = body
    .replace(/<ol class="flow">[\s\S]*?<\/ol>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\]\([^)]+\)/g, ' ');
  const words = (prose.match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}'’‌-]*/gu) || []).length;
  const needed = Math.max(1, Math.ceil(words / WORDS_PER_PICTURE));
  if (pictures < needed) {
    failures.push(`${name}: ${pictures} picture(s) for ${words} words; needs at least ${needed} (one per ${WORDS_PER_PICTURE} words). A step diagram is not a picture: add screenshots, GIFs, frames or mocks of what the text explains.`);
  }

  // Check post body (excluding embedded X blockquotes and fenced code blocks) for em/en dashes.
  const ownText = body
    .replace(/<blockquote class="twitter-tweet"[\s\S]*?<\/blockquote>/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ');
  const dashes = ownText.match(/\u2014|\s\u2013\s/g) || [];
  if (dashes.length > 0) {
    failures.push(`${name}: contains ${dashes.length} em/en dash(es). Omid does not use em dashes in posts; use a period, a comma or parentheses instead.`);
  }
}

if (failures.length) {
  console.error('Post check failed:\n- ' + failures.join('\n- '));
  process.exit(1);
}
console.log('Post check passed.');
