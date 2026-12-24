import * as React from 'react';

import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { expectAccessible } from '../../test/expect-accessible';
import { tab } from '../../test/tab';
import { Button } from '../index';

// The icons have names of their own, which must never reach a screen reader.
const star = <svg role="img" aria-label="Star" />;

function SaveButton(props: React.ComponentProps<typeof Button.Root>) {
  return (
    <Button.Root {...props}>
      <Button.StartIcon>
        <svg role="img" aria-label="Disk" />
      </Button.StartIcon>
      <Button.Label>Save</Button.Label>
      <Button.EndIcon>
        <svg role="img" aria-label="Arrow" />
      </Button.EndIcon>
      <Button.LoadingIndicator>
        <svg role="img" aria-label="Spinner" />
      </Button.LoadingIndicator>
    </Button.Root>
  );
}

test.each([
  ['on', {}],
  ['off', { disabled: true }],
  ['busy', { loading: true }],
  ['an icon alone', { icon: star }],
  ['a busy icon alone', { icon: star, loading: true }],
])(
  'axe finds nothing wrong with a button or link that is %s',
  async (_, state) => {
    await render(
      <>
        <SaveButton {...state} />
        <SaveButton {...state} render={<a href="#save" />} />
      </>
    );
    await expectAccessible();
  }
);

test.each([
  ['button', undefined],
  ['link', <a key="link" href="#save" />],
] as const)(
  'a screen reader user hears a %s called Save, and when it is off or busy',
  async (role, element) => {
    const save = (disabled: boolean) =>
      page.getByRole(role, { name: 'Save', exact: true, disabled });
    const { rerender } = await render(<SaveButton render={element} />);
    await expect.element(save(false)).toBeInTheDocument();
    await expect.element(save(false)).not.toHaveAttribute('aria-busy');

    await rerender(<SaveButton render={element} disabled />);
    await expect.element(save(true)).toBeInTheDocument();
    await expect.element(save(true)).not.toHaveAttribute('aria-busy');

    await rerender(<SaveButton render={element} loading />);
    await expect.element(save(true)).toHaveAttribute('aria-busy', 'true');

    await rerender(<SaveButton render={element} icon={star} />);
    await expect.element(save(false)).toBeInTheDocument();

    await rerender(<SaveButton render={element} icon={star} loading />);
    await expect.element(save(true)).toHaveAttribute('aria-busy', 'true');
  }
);

test('a keyboard user fills in a form and saves it, past the buttons that are off', async () => {
  const send = vi.fn();
  const onOff = vi.fn();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send(new FormData(event.currentTarget).get('name'));
  }

  await render(
    <form onSubmit={handleSubmit}>
      <input name="name" aria-label="Name" />
      <SaveButton disabled onClick={onOff} />
      <SaveButton disabled onClick={onOff} render={<a href="#off" />} />
      <SaveButton type="submit" />
    </form>
  );
  await tab();
  await userEvent.keyboard('Ada');
  await tab();
  await userEvent.keyboard('{Enter}');
  expect(send).toHaveBeenLastCalledWith('Ada');
  await userEvent.keyboard(' ');
  expect(send).toHaveBeenCalledTimes(2);
  expect(onOff).not.toHaveBeenCalled();
});
