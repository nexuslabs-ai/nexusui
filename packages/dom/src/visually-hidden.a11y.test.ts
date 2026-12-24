import { expect, test } from 'vitest';
import { page } from 'vitest/browser';

import { VISUALLY_HIDDEN } from '.';

test('a screen reader user hears the hidden text, and nobody sees it', async () => {
  const label = document.createElement('span');
  label.textContent = 'Close the dialog';
  Object.assign(label.style, VISUALLY_HIDDEN);
  const button = document.createElement('button');
  button.append(label);
  document.body.append(button);

  await expect
    .element(page.getByRole('button', { name: 'Close the dialog' }))
    .toBeInTheDocument();
  expect(label.offsetWidth).toBeLessThanOrEqual(1);
  expect(label.offsetHeight).toBeLessThanOrEqual(1);
});
