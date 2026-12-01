/** Addresses of the site and of its source code, and the two ways to reach the owner. */
export const SITE = 'https://annazez.com';
export const REPOSITORY = 'https://github.com/annazez/annazez.com';

/** The name of the owner. It is the same in each language. */
export const NAME = 'Anna Zezulka';
/** The full record of the work of the owner. The map is the short form of it. */
export const LINKEDIN = 'https://www.linkedin.com/in/anna-zezulka/';
/** The one contact address of the site. */
export const EMAIL = 'anna.zezulka@pm.me';

/**
 * The picture that an app shows for a link to a page (Open Graph): the top of the page in the page language.
 * 1200 × 630 pixels is the size that the large previews of the social networks and the chat apps use.
 * `pnpm run share:image` makes the files.
 */
export const SHARE = {
  width: 1200,
  height: 630,
  path: (locale: string): string => `/share/annazez-${locale}.png`,
} as const;
