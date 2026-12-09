export type PageKind = 'home' | 'about' | 'career' | 'showreel' | 'writing' | 'article' | 'error';
export type ContentLanguage = 'en' | 'fa';

export function canonicalHref(path: string, site: URL) {
  const url = new URL(path, site);
  url.pathname = `${url.pathname.replace(/\/+$/, '')}/`;
  url.search = '';
  url.hash = '';
  return url.href;
}

export function languageAlternates(
  canonical: string,
  lang: string,
  site: URL,
  translationUrl?: string,
  translationLang?: ContentLanguage,
) {
  if (!translationUrl || !translationLang || lang === translationLang) return [];

  const alternate = canonicalHref(translationUrl, site);
  return [
    { lang, href: canonical },
    { lang: translationLang, href: alternate },
    { lang: 'x-default', href: lang === 'en' ? canonical : alternate },
  ];
}

interface StructuredData {
  site: URL;
  canonical: string;
  pageKind?: PageKind;
  title: string;
  description: string;
  lang: string;
  image: string;
  publishedDate?: Date;
  updatedDate?: Date;
  repoUrl?: string;
}

export function pageJsonLd({ site, canonical, pageKind, title, description, lang, image, publishedDate, updatedDate, repoUrl }: StructuredData) {
  const person = { '@id': new URL('#person', site).href };
  const website = { '@id': new URL('#website', site).href };
  const article = { '@id': `${canonical}#article` };
  const sourceCode = { '@id': `${canonical}#source-code` };
  const graph: Record<string, unknown>[] = [
    {
      ...person,
      '@type': 'Person',
      name: 'Omid Saadat',
      jobTitle: 'Creative Technologist',
      url: site.href,
      sameAs: [
        'https://github.com/omid3098',
        'https://www.linkedin.com/in/omidsaadat/',
        'https://x.com/omid3098',
        'https://adplist.org/mentors/omid-saadat',
      ],
    },
    {
      ...website,
      '@type': 'WebSite',
      name: 'Omid Saadat',
      url: site.href,
      publisher: person,
    },
  ];

  if (pageKind === 'about') {
    graph.push({
      '@type': 'ProfilePage',
      '@id': `${canonical}#profile`,
      url: canonical,
      name: title,
      description,
      inLanguage: lang,
      mainEntity: person,
      isPartOf: website,
    });
  }

  if (pageKind === 'article') {
    graph.push({
      ...article,
      '@type': 'BlogPosting',
      url: canonical,
      mainEntityOfPage: canonical,
      headline: title,
      description,
      image,
      author: person,
      isPartOf: website,
      inLanguage: lang,
      datePublished: publishedDate?.toISOString(),
      dateModified: (updatedDate ?? publishedDate)?.toISOString(),
      ...(repoUrl && { about: sourceCode }),
    });

    if (repoUrl) {
      graph.push({
        ...sourceCode,
        '@type': 'SoftwareSourceCode',
        name: title,
        description,
        author: person,
        codeRepository: repoUrl,
        subjectOf: article,
      });
    }
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}
