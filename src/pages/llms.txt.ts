// llms.txt (https://llmstxt.org): an index of the docs for language models,
// linking each page's Markdown version.
import type { APIRoute } from 'astro';
import { navigation } from '../../site.config.mjs';
import { navigationGroups, sourcePages } from '../../scripts/content.mjs';

export const GET: APIRoute = ({ site }) => {
  const origin = new URL(site!).origin;
  const pages = sourcePages();
  const home = pages.find((page) => page.slug === '');
  const sections = navigationGroups(navigation, pages).map(({ label, pages }) => [
    `## ${label}`,
    '',
    ...pages.map((page) => `- [${page.title}](${origin}/${page.slug}.md): ${page.description}`),
  ].join('\n'));
  const text = [
    '# Fermi Trade documentation',
    '',
    `> ${home?.description} This is the protocol documentation and integration reference for traders, market makers, liquidators and integrators.`,
    '',
    'Key facts:',
    '',
    '- Cluster: Solana mainnet-beta. Program ID `FRMiX94PWHbndvySq8xyRx185GvPeggUeKaLmZgVdd4`.',
    '- One on-chain program owns the order book, cross-margin risk engine, funding and liquidation.',
    '- POSq sequences encrypted intents over VDF ticks; a per-market commit/reveal execution queue enforces that order on chain, so the book fills by price, then time.',
    '- An optimistic harness serves fills and book state over HTTP and SSE in milliseconds, ahead of Solana finality.',
    '',
    'Every page below is also available as HTML at the same path without `.md`. The full text of all pages is at',
    `${origin}/llms-full.txt.`,
    '',
    ...sections.flatMap((section) => [section, '']),
    '## Optional',
    '',
    `- [Full documentation](${origin}/llms-full.txt): every page in one file`,
    '- [Trading app](https://app.fermi.trade/perps): trade Fermi perpetuals',
    '- [Fermi Trade](https://fermi.trade/llms.txt): product overview for language models',
    '- [Fermi Labs research](https://fermilabs.xyz): papers and articles on sequencing and market structure',
    '',
  ].join('\n');
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
