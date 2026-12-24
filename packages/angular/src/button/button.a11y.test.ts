import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { expectAccessible } from '../../test/expect-accessible';
import { tab } from '../../test/tab';
import { NxButtonImports } from '../index';

// The icons have names of their own, which must never reach a screen reader.
const PARTS = `
  @if (icon()) {
    <span nxButtonIcon><svg role="img" aria-label="Star"></svg></span>
  }
  <span nxButtonStartIcon><svg role="img" aria-label="Disk"></svg></span>
  <span nxButtonLabel>Save</span>
  <span nxButtonEndIcon><svg role="img" aria-label="Arrow"></svg></span>
  <span nxButtonLoadingIndicator><svg role="img" aria-label="Spinner"></svg></span>
`;

@Component({
  imports: [NxButtonImports],
  template: `
    <button nxButton [disabled]="disabled()" [loading]="loading()">
      ${PARTS}
    </button>
    <a href="#save" nxButton [disabled]="disabled()" [loading]="loading()"
      >${PARTS}</a
    >
  `,
})
class SaveButtons {
  readonly disabled = input(false);
  readonly loading = input(false);
  readonly icon = input(false);
}

type State = Partial<Record<'disabled' | 'loading' | 'icon', boolean>>;

async function render() {
  const fixture = TestBed.createComponent(SaveButtons);
  async function show({
    disabled = false,
    loading = false,
    icon = false,
  }: State) {
    fixture.componentRef.setInput('disabled', disabled);
    fixture.componentRef.setInput('loading', loading);
    fixture.componentRef.setInput('icon', icon);
    await fixture.whenStable();
  }
  await show({});
  return show;
}

test.each<[string, State]>([
  ['on', {}],
  ['off', { disabled: true }],
  ['busy', { loading: true }],
  ['an icon alone', { icon: true }],
  ['a busy icon alone', { icon: true, loading: true }],
])(
  'axe finds nothing wrong with a button or link that is %s',
  async (_, state) => {
    const show = await render();
    await show(state);
    await expectAccessible();
  }
);

test.each(['button', 'link'] as const)(
  'a screen reader user hears a %s called Save, and when it is off or busy',
  async (role) => {
    const save = (disabled: boolean) =>
      page.getByRole(role, { name: 'Save', exact: true, disabled });
    const show = await render();
    await expect.element(save(false)).toBeInTheDocument();
    await expect.element(save(false)).not.toHaveAttribute('aria-busy');

    await show({ disabled: true });
    await expect.element(save(true)).toBeInTheDocument();
    await expect.element(save(true)).not.toHaveAttribute('aria-busy');

    await show({ loading: true });
    await expect.element(save(true)).toHaveAttribute('aria-busy', 'true');

    await show({ icon: true });
    await expect.element(save(false)).toBeInTheDocument();

    await show({ icon: true, loading: true });
    await expect.element(save(true)).toHaveAttribute('aria-busy', 'true');
  }
);

test('a keyboard user fills in a form and saves it, past the buttons that are off', async () => {
  const send = vi.fn();
  const onOff = vi.fn();

  @Component({
    imports: [NxButtonImports],
    template: `
      <form (submit)="$event.preventDefault(); send(name.value)">
        <input #name aria-label="Name" />
        <button nxButton disabled (click)="onOff()">Undo</button>
        <a href="#off" nxButton disabled (click)="onOff()">Docs</a>
        <button nxButton type="submit"><span nxButtonLabel>Save</span></button>
      </form>
    `,
  })
  class ProfileForm {
    readonly send = send;
    readonly onOff = onOff;
  }

  await TestBed.createComponent(ProfileForm).whenStable();
  await tab();
  await userEvent.keyboard('Ada');
  await tab();
  await userEvent.keyboard('{Enter}');
  expect(send).toHaveBeenLastCalledWith('Ada');
  await userEvent.keyboard(' ');
  expect(send).toHaveBeenCalledTimes(2);
  expect(onOff).not.toHaveBeenCalled();
});
