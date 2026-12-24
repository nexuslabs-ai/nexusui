import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  inject,
  input,
} from '@angular/core';
import {
  NxButton,
  NxButtonEndIcon,
  NxButtonIcon,
  NxButtonLabel,
  NxButtonLoadingIndicator,
  NxButtonStartIcon,
} from '@nexusui-so/angular';
import type { ClassValue } from 'clsx';

import { cn } from '../../lib/utils';

import { type ButtonVariants, buttonVariants } from './button-variants';

type ButtonVariant = NonNullable<ButtonVariants['variant']>;
type ButtonSize = NonNullable<ButtonVariants['size']>;

/** Shows only this icon, in a square button. The text stays as a hidden name. */
@Directive({
  selector: '[uiButtonIcon]',
  hostDirectives: [NxButtonIcon],
  host: { class: 'ui:inline-flex ui:shrink-0' },
})
export class UiButtonIcon {}

/** Decorative icon before the label. */
@Directive({
  selector: '[uiButtonStartIcon]',
  hostDirectives: [NxButtonStartIcon],
  host: { class: 'ui:inline-flex ui:shrink-0' },
})
export class UiButtonStartIcon {}

/** Decorative icon after the label. */
@Directive({
  selector: '[uiButtonEndIcon]',
  hostDirectives: [NxButtonEndIcon],
  host: { class: 'ui:inline-flex ui:shrink-0' },
})
export class UiButtonEndIcon {}

/**
 * Triggers an action. Put it on a `<button>`, or on an `<a>` for a link that
 * looks like a button. A disabled link gets `aria-disabled`, leaves the tab
 * order and ignores clicks.
 */
@Component({
  selector: 'button[uiButton], a[uiButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NxButtonLabel, NxButtonLoadingIndicator],
  hostDirectives: [
    {
      directive: NxButton,
      inputs: ['disabled', 'loading', 'type', 'tabindex'],
    },
  ],
  host: {
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    '[class]': 'classes()',
  },
  template: `
    <ng-content select="[uiButtonIcon]" />
    <ng-content select="[uiButtonStartIcon]" />
    <span nxButtonLabel><ng-content /></span>
    <ng-content select="[uiButtonEndIcon]" />
    <span
      nxButtonLoadingIndicator
      class="ui:absolute ui:left-1/2 ui:top-1/2 ui:-translate-x-1/2 ui:-translate-y-1/2"
      >...</span
    >
  `,
})
export class UiButton {
  readonly variant = input<ButtonVariant>('default');
  readonly size = input<ButtonSize>('default');
  readonly userClass = input<ClassValue>('', { alias: 'class' });

  private readonly button = inject(NxButton);
  protected readonly classes = computed(() =>
    cn(
      buttonVariants({
        variant: this.variant(),
        size: this.size(),
        iconOnly: this.button.iconOnly(),
      }),
      this.userClass()
    )
  );
}

export const UiButtonImports = [
  UiButton,
  UiButtonIcon,
  UiButtonStartIcon,
  UiButtonEndIcon,
] as const;
