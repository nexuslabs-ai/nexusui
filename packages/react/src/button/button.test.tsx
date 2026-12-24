import * as React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

import { expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { Button } from '../index';

const save = () => page.getByRole('button', { name: 'Save', exact: true });
const shows = (testId: string) =>
  page.getByTestId(testId).elements().length > 0;

function Icon({ name }: { name: string }) {
  return <svg data-testid={name} width="16" height="16" />;
}

function SaveButton(props: React.ComponentProps<typeof Button.Root>) {
  return (
    <Button.Root {...props}>
      <Button.StartIcon>
        <Icon name="disk" />
      </Button.StartIcon>
      <Button.Label data-testid="label">Save</Button.Label>
      <Button.EndIcon>
        <Icon name="arrow" />
      </Button.EndIcon>
      <Button.LoadingIndicator>
        <Icon name="spinner" />
      </Button.LoadingIndicator>
    </Button.Root>
  );
}

test('saving a form sends it once, however often Save is pressed, then Save works again', async () => {
  const send = vi.fn();
  let finishSending = () => {};

  function ProfileForm() {
    const [saving, setSaving] = React.useState(false);

    async function handleSubmit(event: React.FormEvent) {
      event.preventDefault();
      send();
      setSaving(true);
      await new Promise<void>((resolve) => (finishSending = resolve));
      setSaving(false);
    }

    return (
      <form onSubmit={handleSubmit}>
        <Button.Root>
          <Button.Label>Cancel</Button.Label>
        </Button.Root>
        <SaveButton type="submit" loading={saving} />
      </form>
    );
  }

  await render(<ProfileForm />);
  await page.getByRole('button', { name: 'Cancel' }).click();
  expect(send).not.toHaveBeenCalled();

  const label = page.getByTestId('label').element();
  const { width } = label.getBoundingClientRect();
  expect([shows('disk'), shows('arrow'), shows('spinner')]).toEqual([
    true,
    true,
    false,
  ]);

  await save().click();
  await expect.element(page.getByTestId('spinner')).toBeInTheDocument();
  await save().click({ force: true });
  expect(send).toHaveBeenCalledTimes(1);
  // The spinner replaces what was showing, and the button keeps its width.
  expect([shows('disk'), shows('arrow')]).toEqual([false, false]);
  expect(getComputedStyle(label).opacity).toBe('0');
  expect(label.getBoundingClientRect().width).toBeCloseTo(width, 1);

  finishSending();
  await expect.element(save()).toBeEnabled();
  await save().click();
  expect(send).toHaveBeenCalledTimes(2);
});

test('an icon button in a toolbar shows its icon alone, then only the spinner', async () => {
  const star = <Icon name="star" />;
  const { rerender } = await render(<SaveButton icon={star} />);
  const label = page.getByTestId('label').element() as HTMLElement;

  expect(shows('star')).toBe(true);
  expect([shows('disk'), shows('arrow')]).toEqual([false, false]);
  expect(label.offsetWidth).toBeLessThanOrEqual(1);

  await rerender(<SaveButton icon={star} loading />);
  expect([shows('star'), shows('spinner')]).toEqual([false, true]);
  expect(label.offsetWidth).toBeLessThanOrEqual(1);
});

test("a router's link rendered as a button navigates, and goes nowhere while it is off", async () => {
  const navigate = vi.fn();
  const track = vi.fn();
  const closeMenu = vi.fn();

  function RouterLink({ href, onClick, ...props }: React.ComponentProps<'a'>) {
    function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
      onClick?.(event);
      event.preventDefault();
      navigate(event.currentTarget.pathname);
    }
    return <a {...props} href={href} onClick={handleClick} />;
  }

  const docs = (disabled: boolean) => (
    <Button.Root
      disabled={disabled}
      onClick={track}
      render={<RouterLink href="/docs" onClick={closeMenu} />}
    >
      <Button.Label>Docs</Button.Label>
    </Button.Root>
  );
  const { rerender } = await render(docs(false));
  const link = page.getByRole('link', { name: 'Docs' });

  await link.click();
  expect(navigate).toHaveBeenCalledExactlyOnceWith('/docs');
  expect(track).toHaveBeenCalledTimes(1);
  expect(closeMenu).toHaveBeenCalledTimes(1);

  await rerender(docs(true));
  await link.click({ force: true });
  expect(navigate).toHaveBeenCalledTimes(1);
  expect(track).toHaveBeenCalledTimes(1);
  expect(closeMenu).toHaveBeenCalledTimes(1);
});

test('a design system wraps each part with its own class, style and ref', async () => {
  const root = React.createRef<HTMLButtonElement>();
  const own = (part: string) => ({
    'data-testid': part,
    className: `ds-${part}`,
    // Not inherited, so no part can borrow it from Root.
    style: { maxWidth: '99px' },
  });
  const button = (props: React.ComponentProps<typeof Button.Root>) => (
    <Button.Root ref={root} {...own('root')} {...props}>
      <Button.StartIcon {...own('start')} />
      <Button.Label {...own('text')}>Save</Button.Label>
      <Button.EndIcon {...own('end')} />
      <Button.LoadingIndicator {...own('busy')} />
    </Button.Root>
  );
  async function expectOwn(...parts: string[]) {
    for (const part of parts) {
      const element = page.getByTestId(part);
      await expect.element(element).toHaveClass(`ds-${part}`);
      await expect.element(element).toHaveStyle({ maxWidth: '99px' });
    }
  }

  const { rerender, unmount } = await render(button({}));
  await expectOwn('root', 'start', 'text', 'end');
  expect(root.current).toBe(page.getByTestId('root').element());
  expect(root.current?.matches('[data-disabled], [data-loading]')).toBe(false);

  await rerender(button({ loading: true }));
  await expectOwn('root', 'text', 'busy');
  expect(root.current?.matches('[data-disabled][data-loading]')).toBe(true);

  // Rendered as a link, both sides keep what they set.
  const anchor = React.createRef<HTMLAnchorElement>();
  await rerender(
    button({ render: <a href="/docs" ref={anchor} className="app-link" /> })
  );
  await expectOwn('root');
  await expect.element(page.getByTestId('root')).toHaveClass('app-link');
  expect(root.current).toBe(page.getByTestId('root').element());
  expect(anchor.current).toBe(root.current);

  await unmount();
  expect(root.current).toBeNull();
});

test('a server-rendered page hydrates cleanly, and its button then works', async () => {
  const onClick = vi.fn();
  const app = (
    <>
      <SaveButton onClick={onClick} />
      <SaveButton loading />
      <SaveButton icon={<Icon name="star" />} />
      <SaveButton disabled render={<a href="/docs" />} />
    </>
  );
  const container = document.createElement('div');
  container.innerHTML = renderToString(app);
  document.body.append(container);
  const onRecoverableError = vi.fn();

  const root = hydrateRoot(container, app, { onRecoverableError });
  await vi.waitFor(async () => {
    await save().first().click();
    expect(onClick).toHaveBeenCalled();
  });
  expect(onRecoverableError).not.toHaveBeenCalled();

  root.unmount();
  container.remove();
});

test('a part outside Root says where it belongs', async () => {
  vi.mocked(console.error).mockImplementation(() => {});
  await expect(render(<Button.Label>Save</Button.Label>)).rejects.toThrow(
    'Button.Label must be inside Button.Root.'
  );
  vi.mocked(console.error).mockClear();
});
