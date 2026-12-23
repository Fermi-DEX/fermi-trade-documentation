// Each page's Markdown source at /<slug>.md (the home page at /index.md),
// linked from the page head as rel="alternate" type="text/markdown".
import type { APIRoute, GetStaticPaths } from 'astro';
import { pageMarkdown, sourcePages } from '../../scripts/content.mjs';

export const getStaticPaths: GetStaticPaths = () =>
  sourcePages().map((page) => ({ params: { slug: page.slug || 'index' }, props: { file: page.file } }));

export const GET: APIRoute = ({ props, site }) => {
  const pages = sourcePages();
  const page = pages.find((p) => p.file === props.file)!;
  return new Response(pageMarkdown(page, new URL(site!).origin, pages), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
