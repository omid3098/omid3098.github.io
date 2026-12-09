import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).optional().default([]),
    description: z.string().optional(),
    image: z.string().optional(),
    lang: z.enum(['en', 'fa']).optional().default('en'),
    dir: z.enum(['ltr', 'rtl']).optional().default('ltr'),
    draft: z.boolean().optional().default(false),
    unlisted: z.boolean().optional().default(false),
    noindex: z.boolean().optional().default(false),
    mermaid: z.boolean().optional().default(false),
    order: z.number().optional().default(0),
    wide: z.boolean().optional().default(false),
    meta: z.string().optional(),
    featuredPin: z.number().optional(),
    repoUrl: z.string().url().optional(),
    // Slug of the same post in the other language. Only the English one of the pair is listed.
    translation: z.string().optional(),
    // A project post opens like the project's own home page: icon, tagline, links and its opening film.
    // `prompt` adds a closing install section with a prompt to copy into a coding agent; `download` and `steps`
    // add a second way, by hand, behind a two-way switch; `note` is one line under the section's heading.
    hero: z.object({
      tagline: z.string(),
      sub: z.string().optional(),
      icon: z.string().optional(),
      film: z.string().optional(),
      filmPoster: z.string().optional(),
      filmAlt: z.string().optional(),
      prompt: z.string().optional(),
      note: z.string().optional(),
      download: z.string().optional(),
      steps: z.array(z.object({ title: z.string(), text: z.string() })).optional().default([]),
      links: z.array(z.object({ label: z.string(), href: z.string(), primary: z.boolean().optional() })).optional().default([]),
    }).optional(),
  }),
});

export const collections = { blog };
