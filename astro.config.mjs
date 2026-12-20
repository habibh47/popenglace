import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
export default defineConfig({
  site: 'https://popenglace.sn',
  base: '/',
  trailingSlash: 'always',
  output: 'static',
  build: { format: 'directory', inlineStylesheets: 'auto', assets: '_astro' },
  i18n: { defaultLocale: 'fr', locales: ['fr', 'en'], routing: { prefixDefaultLocale: false } },
  integrations: [sitemap({ i18n: { defaultLocale: 'fr', locales: { fr: 'fr-SN', en: 'en' } } })],
  image: { service: { entrypoint: 'astro/assets/services/sharp' } },
  prefetch: false,
  compressHTML: true
});
