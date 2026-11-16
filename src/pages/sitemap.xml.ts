import type { APIRoute } from 'astro';
import { posts } from '../lib/posts';
import { withBase } from '../lib/paths.mjs';

const escapeXml = (value: string) => value.replace(/[<>&"']/g, char => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char]!);

export const GET: APIRoute = ({ site }) => {
  const entries = [
    { path: '/', modified: undefined },
    { path: '/acerca/', modified: undefined },
    ...posts.map(({ frontmatter }) => ({
      path: `/writeups/${frontmatter.slug}/`,
      modified: frontmatter.updatedAt || frontmatter.publishedAt,
    })),
  ];
  const urls = entries.map(entry => `<url><loc>${escapeXml(new URL(withBase(entry.path), site!).href)}</loc>${entry.modified ? `<lastmod>${entry.modified}</lastmod>` : ''}</url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
