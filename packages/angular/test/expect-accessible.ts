import axe from 'axe-core';
import { expect } from 'vitest';

/**
 * Runs axe on the whole page, since a portal renders outside its container.
 * `region` judges a page's landmarks and `color-contrast` its colours, and a
 * headless component has neither.
 */
export async function expectAccessible() {
  const { violations } = await axe.run(document.body, {
    rules: {
      region: { enabled: false },
      'color-contrast': { enabled: false },
    },
  });
  const problems = violations.map(
    ({ id, help, nodes }) => `${id}: ${help} (${nodes[0]?.html})`
  );
  expect(problems).toEqual([]);
}
