import { SITE } from './links';

/** The title, description and address that search engines read */
export function pageMeta(path: string, title: string, description: string) {
  return [
    { title: title ? `DVC Trip Planner :: ${title}` : 'DVC Trip Planner' },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${SITE}${path}` },
  ];
}
