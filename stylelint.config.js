/**
 * Rules for the styles (CSS files and the style blocks of Astro files).
 * The standard set finds errors. The rules below keep three promises of AGENTS.md:
 * the page follows the settings of the reader, a colour has one home, and a name has one form.
 */
const LIMIT_FUNCTIONS = ['max', 'min', 'clamp'];
const MEDIA_SIZES = ['width', 'min-width', 'max-width', 'height', 'min-height', 'max-height'];

export default {
  extends: ['stylelint-config-standard', 'stylelint-config-html/astro'],
  rules: {
    // Sizes in rem (or em), so the page follows the font size that the reader has set in the browser.
    // A limit can use a different unit: a size can grow with the screen between two sizes in rem.
    'unit-disallowed-list': [
      ['px', 'pt', 'pc', 'cm', 'mm', 'in', 'vw', 'vh', 'vmin', 'vmax', 'dvw', 'dvh', 'svw', 'svh', 'lvw', 'lvh'],
      {
        ignoreFunctions: LIMIT_FUNCTIONS,
        ignoreMediaFeatureNames: { px: MEDIA_SIZES },
        // The sheet is as high as the screen, and no size in rem can say that. `svh` is the screen with all bars of
        // the browser on it, so a bar never covers the name.
        ignoreProperties: { svh: ['min-height'] },
      },
    ],
    // A colour has one home: src/styles/tokens.css. Each other file uses the name of its role.
    'color-no-hex': true,
    'color-named': 'never',
    'function-disallowed-list': ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch'],
    // Class names: `block`, `block__element` and `block--modifier`.
    'selector-class-pattern': [
      '^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$',
      { message: 'Name a class as block, block__element or block--modifier.' },
    ],
    // `:global()` is the way of Astro to reach an element that a script made.
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global'] }],
    // The build tools read an import as a text address.
    'import-notation': 'string',
    // The order of the rules follows the parts of the page. This rule asks for an order by specificity.
    'no-descending-specificity': null,
    'number-max-precision': 5,
    // One way to write a media query, the same in the styles and in the scripts.
    'media-feature-range-notation': 'prefix',
  },
  overrides: [{ files: ['src/styles/tokens.css'], rules: { 'color-no-hex': null } }],
};
