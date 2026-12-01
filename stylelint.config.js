/**
 * Rules for the styles (CSS files and the style blocks of Astro files).
 * The standard set finds errors. The rules below keep the design rules of AGENTS.md.
 */
const LIMIT_FUNCTIONS = ['max', 'min', 'clamp'];
const MEDIA_SIZES = ['width', 'min-width', 'max-width', 'height', 'min-height', 'max-height'];

export default {
  extends: ['stylelint-config-standard', 'stylelint-config-html/astro'],
  rules: {
    // Design rule 4: sizes in rem (or em), so the page follows the font size that the reader has set in the browser.
    // A limit can use a different unit: the name grows with the screen between two sizes in rem.
    'unit-disallowed-list': [
      ['px', 'pt', 'pc', 'cm', 'mm', 'in', 'vw', 'vh', 'vmin', 'vmax', 'dvw', 'dvh', 'svw', 'svh', 'lvw', 'lvh'],
      { ignoreFunctions: LIMIT_FUNCTIONS, ignoreMediaFeatureNames: { px: MEDIA_SIZES } },
    ],
    // Design rule 3: a colour comes from a role in tokens.css.
    'color-no-hex': true,
    'color-named': 'never',
    'function-disallowed-list': ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch'],
    // Class names: `block`, `block__element` and `block--modifier`. The type classes `t-*` and the states `is-*` fit too.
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
  overrides: [
    // The colours of the page are in this file only.
    { files: ['src/styles/tokens.css'], rules: { 'color-no-hex': null } },
    // The text for screen readers is one pixel wide and high, on each screen.
    { files: ['src/styles/reset.css'], rules: { 'unit-disallowed-list': null } },
  ],
};
