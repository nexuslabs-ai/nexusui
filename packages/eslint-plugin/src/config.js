import plugin from './index.js';

export const componentRuleSet = {
  '@nexusui-so/class-conventions': 'error',
  '@nexusui-so/no-render-prop-types': 'error',
  '@nexusui-so/no-multi-statement-jsx-handler': 'error',
};

export function nexusuiComponentConfig(options = {}) {
  const { files } = options;

  return {
    ...(files ? { files } : {}),
    plugins: {
      '@nexusui-so': plugin,
    },
    rules: componentRuleSet,
  };
}

export default {
  plugin,
  componentRuleSet,
  nexusuiComponentConfig,
};
