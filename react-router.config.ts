import { readdirSync, readFileSync } from 'node:fs';
import type { Config } from '@react-router/dev/config';

const resortPaths = readdirSync('data/resorts').map((file) => {
  const { slug } = JSON.parse(readFileSync(`data/resorts/${file}`, 'utf8')) as { slug: string };
  return `/resort/${slug}`;
});

// The site is served from S3 with no server, so every page is rendered to HTML at build time
export default {
  ssr: false,
  prerender: ({ getStaticPaths }) => [...getStaticPaths(), ...resortPaths],
} satisfies Config;
