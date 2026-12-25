import { defineConfig } from 'astro/config';

import { SITE } from './src/data/site.ts';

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
  // The site has no Markdown pages. The default highlighter writes inline styles, and the content policy forbids them.
  markdown: { syntaxHighlight: false },
});
