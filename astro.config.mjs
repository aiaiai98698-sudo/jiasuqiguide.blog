import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

const siteUrl = 'https://jiasuqiguide.blog';

export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [mdx()],
  markdown: {
    shikiConfig: {
      theme: 'github-light',
    },
  },
});
