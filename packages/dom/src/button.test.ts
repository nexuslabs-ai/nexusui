import { expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';

import { mountButton, setState } from '../test/button';

import { blockDisabledClicks } from '.';

const docs = () => page.getByRole('link', { name: 'Docs' });

test('a link component goes nowhere while it is off, and works once it is on', async () => {
  const link = mountButton('a', 'Docs', { disabled: true });
  blockDisabledClicks(link);
  const onClick = vi.fn();
  link.addEventListener('click', onClick);

  await docs().click({ force: true });
  expect(window.location.hash).toBe('');
  expect(onClick).not.toHaveBeenCalled();

  setState(link, { loading: true });
  await docs().click({ force: true });
  expect(window.location.hash).toBe('');
  expect(onClick).not.toHaveBeenCalled();

  setState(link, {});
  await docs().click();
  expect(window.location.hash).toBe('#docs');
  expect(onClick).toHaveBeenCalledTimes(1);
});

test('a middle-click on a link that is off opens no tab', async () => {
  blockDisabledClicks(mountButton('a', 'Docs', { disabled: true }));
  const prevented = vi.fn();
  // `window` hears the event before the link does, so read the result after.
  window.addEventListener(
    'auxclick',
    (event) => setTimeout(() => prevented(event.defaultPrevented)),
    { capture: true, once: true }
  );

  await docs().click({ button: 'middle', force: true });
  await vi.waitFor(() => expect(prevented).toHaveBeenCalledWith(true));
});

test('a component that unmounts stops blocking its element', async () => {
  const link = mountButton('a', 'Docs', { disabled: true });
  const cleanup = blockDisabledClicks(link);
  cleanup();

  await docs().click({ force: true });
  expect(window.location.hash).toBe('#docs');
});

test('a stylesheet can tell on, off and busy apart', () => {
  const button = mountButton('button', 'Save');
  expect(button.matches('[data-disabled], [data-loading]')).toBe(false);

  setState(button, { disabled: true });
  expect(button.matches('[data-disabled]:not([data-loading])')).toBe(true);

  setState(button, { loading: true });
  expect(button.matches('[data-disabled][data-loading]')).toBe(true);
});
