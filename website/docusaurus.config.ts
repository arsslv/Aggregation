import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import rehypeCallouts from 'rehype-callouts';

const config: Config = {
  title: 'Полезное для меня',
  tagline: 'Моя коллекция полезных ресурсов, цитат и материалов для саморазвития!',
  favicon: 'img/hole.png',

  future: {
    v4: true,
  },

  url: 'https://arsslv.github.io',
  baseUrl: '/Aggregation/',
  organizationName: 'arsslv',
  projectName: 'Aggregation',
  trailingSlash: true,

  onBrokenLinks: 'warn',

  i18n: {
    defaultLocale: 'ru',
    locales: ['ru'],
  },

  markdown: {
    format: 'detect',
  },

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          rehypePlugins: [rehypeCallouts],
          editUrl: 'https://github.com/arsslv/Aggregation/tree/main/website/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        language: ['ru', 'en'],
        docsRouteBasePath: '/',
        indexDocs: true,
        indexBlog: false,
        indexPages: false,
      },
    ],
  ],

  themeConfig: {
    docs: {
      sidebar: {
        autoCollapseCategories: true,
        hideable: true,
      },
    },
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Полезное для меня',
      logo: {
        alt: 'Полезное для меня',
        src: 'img/hole.png',
      },
      items: [
        {
          to: '/pomodoro/stats/',
          label: 'Статистика',
          position: 'right',
        },
        {
          href: 'https://aggregation.avkl.spb.ru/',
          label: 'Закрытый раздел',
          position: 'right',
        },
        {
          href: 'https://github.com/arsslv/Aggregation',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Ссылки',
          items: [
            {label: 'GitHub', href: 'https://github.com/arsslv/Aggregation'},
            {label: 'Telegram', href: 'https://t.me/arseniysslv'},
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Arseniy Suslov`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'java'],
    },
    tableOfContents: {
      minHeadingLevel: 2,
      maxHeadingLevel: 4,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
