import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'Ateliers',
  tagline: 'For a Better Future. — より良い未来のために。',
  future: {
    v4: true,
  },

  // GitHub Pages deployment settings for ateliers.dev.
  url: 'https://ateliers.dev',
  baseUrl: '/',
  organizationName: 'Ateliers-Dev',
  projectName: 'ateliers-website',

  headTags: [
    {
      tagName: 'link',
      attributes: {
        rel: 'icon',
        type: 'image/svg+xml',
        href: '/img/brand/favicon-light.svg',
        media: '(prefers-color-scheme: light)',
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'icon',
        type: 'image/svg+xml',
        href: '/img/brand/favicon-dark.svg',
        media: '(prefers-color-scheme: dark)',
      },
    },
  ],

  onBrokenLinks: 'throw',
  markdown: {
    mermaid: true,
  },
  i18n: {
    defaultLocale: 'ja',
    locales: ['ja'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          path: 'content',
          routeBasePath: 'docs',
          include: [
            '**/*.{md,mdx}',
            '../../Docs/design/document-design-principles.md',
            '../../Docs/policies/ai-collaboration-policy.md',
            '../../Docs/policies/continuous-improvement-policy.md',
            '../../Docs/policies/review-quality-policy.md',
            '../../Docs/references/document-content-guidance.md',
            '../../Docs/workflows/implementation-workflow.md',
            '../../Docs/workflows/review-workflow.md',
          ],
          sidebarPath: './sidebars.ts',
          editUrl: ({docPath}) => `https://github.com/Ateliers-Dev/ateliers-workspace/edit/main/${docPath}`,
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/docusaurus-social-card.jpg',
    colorMode: {
      defaultMode: 'light',
      respectPrefersColorScheme: false,
    },
    navbar: {
      logo: {
        alt: 'Ateliers',
        src: 'img/brand/ateliers-combination-light.svg',
        srcDark: 'img/brand/ateliers-combination-dark.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'aboutSidebar',
          label: 'About',
          position: 'left',
        },
        {
          type: 'docSidebar',
          sidebarId: 'developmentGuidelinesSidebar',
          label: 'Development Guidelines',
          position: 'left',
        },
        {
          type: 'docSidebar',
          sidebarId: 'projectKnowledgeSidebar',
          label: 'Project Knowledge',
          position: 'left',
        },
        {
          href: 'https://github.com/Ateliers-Dev',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Ateliers-Dev',
          items: [
            {
              label: 'GitHub Organization',
              href: 'https://github.com/Ateliers-Dev',
            },
            {
              label: 'Website Repository',
              href: 'https://github.com/Ateliers-Dev/ateliers-website',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Ateliers-Dev.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['csharp', 'cshtml', 'powershell', 'yaml', 'json', 'mermaid'],
    },
  } satisfies Preset.ThemeConfig,
  themes: ['@docusaurus/theme-mermaid'],
};

export default config;
