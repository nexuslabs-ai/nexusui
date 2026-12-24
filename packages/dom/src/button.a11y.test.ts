import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { mountButton, setState } from '../test/button';
import { tab } from '../test/tab';

import { blockDisabledClicks } from '.';

test('a keyboard user tabs past everything that is off or busy', async () => {
  mountButton('button', 'Undo', { disabled: true });
  mountButton('button', 'Sync', { loading: true });
  mountButton('a', 'Docs', { disabled: true });
  mountButton('a', 'Report', { loading: true });
  const save = mountButton('button', 'Save');
  const help = mountButton('a', 'Help');

  await tab();
  expect(document.activeElement).toBe(save);
  await tab();
  expect(document.activeElement).toBe(help);
});

test('a keyboard user on a link that turns off can no longer follow it', async () => {
  const link = mountButton('a', 'Docs');
  blockDisabledClicks(link);
  await tab();
  setState(link, { disabled: true });
  expect(document.activeElement).toBe(link);

  await userEvent.keyboard('{Enter}');
  expect(window.location.hash).toBe('');
});

test('a screen reader user hears what is off and what is busy', async () => {
  const save = mountButton('button', 'Save');
  const docs = mountButton('a', 'Docs');
  const on = (role: 'button' | 'link', name: string) =>
    page.getByRole(role, { name, disabled: false });
  const off = (role: 'button' | 'link', name: string) =>
    page.getByRole(role, { name, disabled: true });

  await expect.element(on('button', 'Save')).toBeInTheDocument();
  await expect.element(on('link', 'Docs')).toBeInTheDocument();
  expect(save.ariaBusy).not.toBe('true');

  setState(save, { disabled: true });
  setState(docs, { disabled: true });
  await expect.element(off('button', 'Save')).toBeInTheDocument();
  await expect.element(off('link', 'Docs')).toBeInTheDocument();
  expect(save.ariaBusy).not.toBe('true');

  setState(save, { loading: true });
  setState(docs, { loading: true });
  await expect.element(off('button', 'Save')).toBeInTheDocument();
  await expect.element(off('link', 'Docs')).toBeInTheDocument();
  expect(save.ariaBusy).toBe('true');
  expect(docs.ariaBusy).toBe('true');
});
