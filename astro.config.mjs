import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { navigation, domain } from './site.config.mjs';
import { remarkDocLinks } from './scripts/content.mjs';

// Archivo (body) and Newsreader (display headings) come from Google Fonts, as in
// the trading app; Paper Mono is self-hosted under public/fonts.
const fonts = 'https://fonts.googleapis.com/css2?family=Archivo:wght@100..900&family=Newsreader:ital,opsz,wght@0,6..72,300..600;1,6..72,300..600&display=swap';

export default defineConfig({
  site: process.env.SITE_URL || `https://${domain}`,
  trailingSlash: 'always',
  markdown: { remarkPlugins: [remarkDocLinks] },
  integrations: [starlight({
    title: 'Fermi Trade Docs',
    description: 'Fermi Trade protocol documentation and integration reference.',
    customCss: ['./src/styles/fermi.css'],
    social: [{ icon: 'github', label: 'Documentation on GitHub', href: 'https://github.com/Fermi-DEX/fermi-trade-documentation' }],
    editLink: { baseUrl: 'https://github.com/Fermi-DEX/fermi-trade-documentation/edit/main/' },
    sidebar: navigation,
    components: {
      SiteTitle: './src/components/SiteTitle.astro',
      SocialIcons: './src/components/SocialIcons.astro',
      Head: './src/components/Head.astro',
    },
    head: [
      { tag: 'link', attrs: { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' } },
      { tag: 'meta', attrs: { name: 'theme-color', content: '#001409' } },
      { tag: 'link', attrs: { rel: 'preload', href: '/fonts/PaperMono-VF.woff2', as: 'font', type: 'font/woff2', crossorigin: '' } },
      { tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' } },
      { tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' } },
      { tag: 'link', attrs: { rel: 'stylesheet', href: fonts } },
    ],
    expressiveCode: {
      themes: ['github-dark', 'github-light'],
      // Square, ruled frames on a sunken surface, like code in the app's docs.
      styleOverrides: {
        borderRadius: '0px',
        borderColor: 'var(--sl-color-gray-5)',
        codeBackground: 'var(--fermi-code-bg)',
        codeFontFamily: "'Paper Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
        codeFontSize: '0.8125rem',
        codeLineHeight: '1.6',
        uiFontFamily: "'Archivo', -apple-system, BlinkMacSystemFont, sans-serif",
        frames: {
          shadowColor: 'transparent',
          editorTabBarBackground: 'var(--fermi-code-bg)',
          editorActiveTabBackground: 'var(--fermi-code-bg)',
          editorActiveTabIndicatorTopColor: 'var(--sl-color-accent)',
          editorTabBarBorderBottomColor: 'var(--sl-color-gray-5)',
          terminalTitlebarBackground: 'var(--fermi-code-bg)',
          terminalTitlebarBorderBottomColor: 'var(--sl-color-gray-5)',
          terminalBackground: 'var(--fermi-code-bg)',
          inlineButtonBorder: 'var(--sl-color-gray-4)',
        },
      },
    },
  })],
});
