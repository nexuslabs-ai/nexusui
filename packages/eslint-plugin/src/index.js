import { createRequire } from 'node:module';

import classConventions from './rules/class-conventions.js';
import noJsdocDataTags from './rules/no-jsdoc-data-tags.js';
import noMultiStatementJsxHandler from './rules/no-multi-statement-jsx-handler.js';
import noRenderPropTypes from './rules/no-render-prop-types.js';
import shippableStory from './rules/shippable-story.js';

// Read from package.json, because ESLint's cache keys off meta.version.
const { name, version } = createRequire(import.meta.url)('../package.json');

const plugin = {
  meta: { name, version },
  rules: {
    'class-conventions': classConventions,
    'no-render-prop-types': noRenderPropTypes,
    'no-multi-statement-jsx-handler': noMultiStatementJsxHandler,
    'no-jsdoc-data-tags': noJsdocDataTags,
    'shippable-story': shippableStory,
  },
};

export default plugin;
export const { rules } = plugin;
