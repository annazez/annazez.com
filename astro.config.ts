import { defineConfig, fontProviders } from 'astro/config';

import { writeFont } from './scripts/font.ts';
import { NAME, SITE } from './src/data/site.ts';

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  // The styles are a part of the page, so a visitor gets the page and its look in one answer.
  build: { inlineStylesheets: 'always' },
  // Each page carries its content policy. The build gives each script and each style of the page a hash,
  // so the browser runs nothing that the build did not make. `public/_headers` adds the headers that a page cannot set.
  security: {
    csp: {
      directives: [
        "default-src 'none'",
        "img-src 'self'",
        "font-src 'self'",
        "connect-src 'self'",
        "base-uri 'none'",
        "form-action 'none'",
        // Trusted Types: a script cannot make HTML or a script from a string. The site has no policy that permits it.
        "require-trusted-types-for 'script'",
      ],
    },
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Inter',
      cssVariable: '--font-inter',
      // The name waits a tenth of a second for its typeface, so a usual network never shows a different one first.
      // On a slow network the typeface of the system stands in. On a device of Apple that is San Francisco.
      display: 'fallback',
      fallbacks: ['system-ui', 'sans-serif'],
      optimizedFallbacks: false,
      options: { variants: [{ src: [await writeFont(NAME)], weight: 300, style: 'normal' }] },
    },
  ],
  // The site has no Markdown pages. The default highlighter writes inline styles, and the content policy forbids them.
  markdown: { syntaxHighlight: false },
});
