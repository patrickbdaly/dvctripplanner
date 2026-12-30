import { SITE } from './links';

/** The title, description and address for search engines, and for the preview when someone shares a link */
export function pageMeta(path: string, title: string, description: string) {
  const url = `${SITE}${path}`;
  const fullTitle = title ? `DVC Trip Planner :: ${title}` : 'DVC Trip Planner';
  return [
    { title: fullTitle },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: fullTitle },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: `${SITE}/share.png` },
    { property: 'og:image:width', content: '1280' },
    { property: 'og:image:height', content: '640' },
    { property: 'og:image:alt', content: 'The DVC Trip Planner logo, a castle' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ];
}
