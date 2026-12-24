import { Component, Directive, input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';

import { NxButtonImports, NxButtonLabel } from '../index';

const save = () => page.getByRole('button', { name: 'Save', exact: true });

test('saving a form sends it once, however often Save is pressed, then Save works again', async () => {
  const send = vi.fn();

  @Component({
    imports: [NxButtonImports],
    template: `
      <form (submit)="$event.preventDefault(); submit()">
        <button nxButton><span nxButtonLabel>Cancel</span></button>
        <button nxButton type="submit" [loading]="saving()">
          <span nxButtonStartIcon data-testid="disk">+</span>
          <span nxButtonLabel data-testid="label">Save</span>
          <span nxButtonEndIcon data-testid="arrow">→</span>
          <span nxButtonLoadingIndicator data-testid="spinner">…</span>
        </button>
      </form>
    `,
  })
  class ProfileForm {
    readonly saving = signal(false);

    submit() {
      send();
      this.saving.set(true);
    }
  }

  const fixture = TestBed.createComponent(ProfileForm);
  await fixture.whenStable();
  await page.getByRole('button', { name: 'Cancel' }).click();
  expect(send).not.toHaveBeenCalled();

  const label = page.getByTestId('label').element();
  const { width } = label.getBoundingClientRect();
  await expect.element(page.getByTestId('disk')).toBeVisible();
  await expect.element(page.getByTestId('arrow')).toBeVisible();
  await expect.element(page.getByTestId('spinner')).not.toBeVisible();

  await save().click();
  await expect.element(page.getByTestId('spinner')).toBeVisible();
  await save().click({ force: true });
  expect(send).toHaveBeenCalledTimes(1);
  // The spinner replaces what was showing, and the button keeps its width.
  await expect.element(page.getByTestId('disk')).not.toBeVisible();
  await expect.element(page.getByTestId('arrow')).not.toBeVisible();
  expect(getComputedStyle(label).opacity).toBe('0');
  expect(label.getBoundingClientRect().width).toBeCloseTo(width, 1);

  fixture.componentInstance.saving.set(false);
  await expect.element(save()).toBeEnabled();
  await save().click();
  expect(send).toHaveBeenCalledTimes(2);
});

test('an icon button in a toolbar shows its icon alone, then only the spinner', async () => {
  @Component({
    imports: [NxButtonImports],
    template: `
      <button nxButton [loading]="loading()">
        @if (compact()) {
          <span nxButtonIcon data-testid="star">★</span>
        }
        <span nxButtonStartIcon data-testid="disk">+</span>
        <span nxButtonLabel data-testid="label">Save</span>
        <span nxButtonEndIcon data-testid="arrow">→</span>
        <span nxButtonLoadingIndicator data-testid="spinner">…</span>
      </button>
    `,
  })
  class Toolbar {
    readonly compact = input(true);
    readonly loading = input(false);
  }

  const fixture = TestBed.createComponent(Toolbar);
  await fixture.whenStable();
  const label = page.getByTestId('label').element() as HTMLElement;
  await expect.element(page.getByTestId('star')).toBeVisible();
  await expect.element(page.getByTestId('disk')).not.toBeVisible();
  await expect.element(page.getByTestId('arrow')).not.toBeVisible();
  expect(label.offsetWidth).toBeLessThanOrEqual(1);

  fixture.componentRef.setInput('loading', true);
  await expect.element(page.getByTestId('spinner')).toBeVisible();
  await expect.element(page.getByTestId('star')).not.toBeVisible();
  expect(label.offsetWidth).toBeLessThanOrEqual(1);

  // The toolbar gets room for words.
  fixture.componentRef.setInput('loading', false);
  fixture.componentRef.setInput('compact', false);
  await expect.element(page.getByTestId('disk')).toBeVisible();
  expect(label.offsetWidth).toBeGreaterThan(1);
});

test("a router's link used as a button navigates, and goes nowhere while it is off", async () => {
  const navigate = vi.fn();
  const track = vi.fn();

  @Directive({
    selector: 'a[appLink]',
    host: { '(click)': '$event.preventDefault(); navigate(appLink())' },
  })
  class AppLink {
    readonly appLink = input.required<string>();
    readonly navigate = navigate;
  }

  @Component({
    imports: [AppLink, NxButtonImports],
    template: `
      <a
        href="/docs"
        appLink="/docs"
        nxButton
        [disabled]="disabled()"
        (click)="track()"
        ><span nxButtonLabel>Docs</span></a
      >
    `,
  })
  class Nav {
    readonly disabled = input(false);
    readonly track = track;
  }

  const fixture = TestBed.createComponent(Nav);
  await fixture.whenStable();
  const link = page.getByRole('link', { name: 'Docs' });

  await link.click();
  expect(navigate).toHaveBeenCalledExactlyOnceWith('/docs');
  expect(track).toHaveBeenCalledTimes(1);

  fixture.componentRef.setInput('disabled', true);
  await fixture.whenStable();
  await link.click({ force: true });
  expect(navigate).toHaveBeenCalledTimes(1);
  expect(track).toHaveBeenCalledTimes(1);
});

test('a design system gives each part its own class and style', async () => {
  @Component({
    imports: [NxButtonImports],
    template: `
      <button
        nxButton
        class="ds-root"
        [style.color]="color"
        [loading]="loading()"
      >
        <i nxButtonStartIcon class="ds-start" [style.color]="color"></i>
        <i nxButtonLabel class="ds-label" [style.color]="color">Save</i>
        <i nxButtonEndIcon class="ds-end" [style.color]="color"></i>
        <i nxButtonLoadingIndicator class="ds-busy" [style.color]="color"></i>
      </button>
    `,
  })
  class DsButton {
    readonly loading = input(false);
    readonly color = 'green';
  }

  const fixture = TestBed.createComponent(DsButton);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const root = host.querySelector('button')!;
  const colors = () =>
    ['root', 'start', 'label', 'end', 'busy'].map(
      (part) => host.querySelector<HTMLElement>(`.ds-${part}`)?.style.color
    );
  expect(colors()).toEqual(Array(5).fill('green'));
  expect(root.matches('[data-disabled], [data-loading]')).toBe(false);

  fixture.componentRef.setInput('loading', true);
  await fixture.whenStable();
  expect(colors()).toEqual(Array(5).fill('green'));
  expect(root.matches('[data-disabled][data-loading]')).toBe(true);
});

test('a part outside nxButton says what it needs', () => {
  @Component({
    imports: [NxButtonLabel],
    template: `<span nxButtonLabel>Save</span>`,
  })
  class Page {}

  expect(() => TestBed.createComponent(Page)).toThrow(/NxButton/);
});
