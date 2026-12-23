import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { descriptions } from '../site.config.mjs';

export function sourcePages(root = process.cwd()) {
  return readdirSync(root).filter((file) => file === 'README.md' || /^\d{2}-.+\.md$/.test(file)).sort().map((file) => {
    const body = readFileSync(path.join(root, file), 'utf8');
    const heading = body.match(/^#\s+(.+)$/m)?.[1] || file;
    return {
      file, body,
      slug: file === 'README.md' ? '' : file.replace(/^\d{2}-/, '').replace(/\.md$/, ''),
      title: file === 'README.md' ? 'Fermi Trade documentation' : heading.replace(/^\d+\s*[·.\-–—]\s*/, ''),
      description: descriptions[file.replace(/^\d{2}-/, '').replace(/\.md$/, '')] || describe(body),
    };
  });
}

// Rewrite actual Markdown links, leaving code examples and source files untouched.
export function remarkDocLinks() {
  const routes = new Map(sourcePages().map((page) => [page.file, `/${page.slug ? page.slug + '/' : ''}`]));
  function walk(node) {
    // Starlight supplies the page H1; additional source H1s become sections.
    if (node.type === 'heading' && node.depth === 1) node.depth = 2;
    if ((node.type === 'link' || node.type === 'definition') && node.url) {
      const match = node.url.match(/^(?:\.\/)?([^/#?]+\.md)(#[^?]*)?$/);
      if (match && routes.has(match[1])) node.url = routes.get(match[1]) + (match[2] || '');
    }
    node.children?.forEach(walk);
  }
  return walk;
}

// Search engines and answer engines show the meta description as the page's
// summary, so each page gets its own: its opening prose as plain text, cut at a
// sentence (or word) boundary within about 160 characters.
export function describe(body, limit = 160) {
  let fenced = false;
  const paragraphs = [[]];
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; paragraphs.push([]); continue; }
    // Skip code, headings, quotes, tables, HTML, list items and their indented continuations.
    if (/^#{2,}\s/.test(line)) { paragraphs.push(null, []); continue; }
    if (fenced || !line.trim() || /^(\s|[#>|<]|[-*+] |\d+\. )/.test(line)) { paragraphs.push([]); continue; }
    paragraphs.at(-1).push(line.trim());
  }
  // Join short opening paragraphs, but stop at one that introduces a list.
  let text = '';
  for (const lines of paragraphs) {
    // A heading ends the opening section once there is some text.
    if (lines === null) { if (text) break; continue; }
    if (text.length >= 110 || text.endsWith(':')) break;
    if (lines.length) text = `${text} ${plain(lines.join(' '))}`.trim();
  }
  // "…to the spot oracle. On Fermi:" reads better without the lead-in.
  if (text.endsWith(':')) text = text.replace(/(?<=[.!?])\s+[^.!?]+:$/, '').replace(/:$/, '.');
  if (text.length <= limit) return text;
  const ends = [...text.slice(0, limit + 1).matchAll(/[.!?](?=\s)/g)].map((m) => m.index + 1).filter((i) => i >= 60);
  if (ends.length) return text.slice(0, ends.at(-1));
  const cut = text.slice(0, limit);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:—–-]+$/, '') + '…';
}

export function plain(markdown) {
  return markdown
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/(\*\*|__|\*|_)(?=\S)([^*_]+?)\1/g, '$2')
    .replace(/\s+/g, ' ')
    .trim();
}

// The page as plain Markdown for agents (served at /<slug>.md and in
// llms-full.txt): a clean title, its summary, the canonical URL, and links to
// other pages made absolute.
export function pageMarkdown(page, origin, pages = sourcePages()) {
  const routes = new Map(pages.map((p) => [p.file, `${origin}/${p.slug ? p.slug + '/' : ''}`]));
  const body = page.body
    .replace(/^#\s+.+\r?\n/, '')
    .replace(/\]\((?:\.\/)?([^/#?)\s]+\.md)(#[^)\s]*)?\)/g, (match, file, hash = '') => routes.has(file) ? `](${routes.get(file)}${hash})` : match)
    .trim();
  const url = routes.get(page.file);
  return `# ${page.title}\n\n> ${page.description}\n\nSource: ${url}\n\n${body}\n`;
}

// Pages in sidebar order, grouped as the sidebar groups them.
export function navigationGroups(navigation, pages = sourcePages()) {
  const bySlug = new Map(pages.map((p) => [p.slug, p]));
  return navigation.filter((entry) => entry.items).map((entry) => ({
    label: entry.label,
    pages: entry.items.map((item) => bySlug.get(item.slug)).filter(Boolean),
  }));
}
