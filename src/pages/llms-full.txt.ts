// Every documentation page as Markdown, in sidebar order, for language models.
import type { APIRoute } from 'astro';
import { navigation } from '../../site.config.mjs';
import { navigationGroups, pageMarkdown, sourcePages } from '../../scripts/content.mjs';

export const GET: APIRoute = ({ site }) => {
  const origin = new URL(site!).origin;
  const pages = sourcePages();
  const ordered = [pages.find((page) => page.slug === ''), ...navigationGroups(navigation, pages).flatMap((group) => group.pages)];
  const seen = new Set();
  const text = ordered
    .filter((page) => page && !seen.has(page.file) && seen.add(page.file))
    .map((page) => pageMarkdown(page, origin, pages))
    .join('\n---\n\n');
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
