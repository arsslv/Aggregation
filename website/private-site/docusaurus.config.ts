import {realpathSync, statSync} from 'node:fs';
import path from 'node:path';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import rehypeCallouts from 'rehype-callouts';

const repoRoot = realpathSync(path.resolve(__dirname, '../..'));
const contentDir = process.env.AGGREGATION_PRIVATE_CONTENT;

if (!contentDir || !path.isAbsolute(contentDir)) {
  throw new Error('Set AGGREGATION_PRIVATE_CONTENT to an absolute path outside the repository.');
}

function externalDirectory(directory: string): string {
  const resolved = realpathSync(directory);
  const relative = path.relative(repoRoot, resolved);
  const outsideRepo = path.isAbsolute(relative) || relative === '..' ||
    relative.startsWith(`..${path.sep}`);
  if (!outsideRepo) {
    throw new Error('Private content directories must be outside the repository.');
  }
  if (!statSync(resolved).isDirectory()) {
    throw new Error(`Not a directory: ${resolved}`);
  }
  return resolved;
}

const contentRoot = externalDirectory(contentDir);
const docsDir = externalDirectory(path.join(contentRoot, 'docs'));

const config: Config = {
  title: 'Закрытый раздел',
  url: 'https://aggregation.avkl.spb.ru',
  baseUrl: '/',
  trailingSlash: true,
  noIndex: true,
  i18n: {defaultLocale: 'ru', locales: ['ru']},
  markdown: {format: 'detect'},
  staticDirectories: [externalDirectory(path.join(contentRoot, 'static'))],
  presets: [
    [
      'classic',
      {
        docs: {
          path: docsDir,
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          rehypePlugins: [rehypeCallouts],
        },
        blog: false,
        pages: false,
        sitemap: false,
        theme: {customCss: require.resolve('../src/css/custom.css')},
      } satisfies Preset.Options,
    ],
  ],
  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        language: ['ru', 'en'],
        docsDir,
        docsRouteBasePath: '/',
        // Keep local search working with the site's noindex directive for crawlers.
        forceIgnoreNoIndex: true,
        indexBlog: false,
        indexPages: false,
      },
    ],
  ],
  themeConfig: {
    colorMode: {respectPrefersColorScheme: true},
    navbar: {
      title: 'Закрытый раздел',
      items: [
        {href: 'https://arsslv.github.io/Aggregation/', label: 'Публичный сайт', position: 'right'},
      ],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
