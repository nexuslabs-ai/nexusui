import {
  booleanAttribute,
  computed,
  contentChild,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import {
  blockDisabledClicks,
  buttonAttributes,
  VISUALLY_HIDDEN,
} from '@nexusui-so/dom';

/**
 * The button's only icon. The label becomes a hidden name, and the start and
 * end icons don't show. Hidden from assistive technology, and while loading.
 */
@Directive({
  selector: '[nxButtonIcon]',
  host: {
    'aria-hidden': 'true',
    'data-slot': 'button-icon',
    '[style.display]': 'button.loading() ? "none" : null',
  },
})
export class NxButtonIcon {
  protected readonly button = inject(NxButton);
}

/**
 * The pressable element. Put it on a `<button>`, or on an `<a>` for a link
 * that acts as a button. A disabled link gets `aria-disabled`, leaves the tab
 * order and ignores clicks.
 */
@Directive({
  selector: 'button[nxButton], a[nxButton]',
  host: {
    'data-slot': 'button',
    '[attr.data-disabled]': 'attributes()["data-disabled"]',
    '[attr.data-loading]': 'attributes()["data-loading"]',
    '[attr.aria-disabled]': 'attributes()["aria-disabled"]',
    '[attr.aria-busy]': 'attributes()["aria-busy"]',
    '[attr.disabled]': 'attributes().disabled ? "" : null',
    '[attr.tabindex]': 'attributes().tabIndex ?? tabindex()',
    '[attr.type]': 'native ? type() : null',
  },
})
export class NxButton {
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly tabindex = input<number | string>();

  private readonly icon = contentChild(NxButtonIcon);
  /** Button has an `nxButtonIcon`, so it shows alone. */
  readonly iconOnly = computed(() => this.icon() !== undefined);

  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly native = this.element.tagName === 'BUTTON';
  protected readonly attributes = computed(() =>
    buttonAttributes(
      { disabled: this.disabled(), loading: this.loading() },
      this.native
    )
  );

  constructor() {
    inject(DestroyRef).onDestroy(blockDisabledClicks(this.element));
  }
}

/**
 * A decorative icon before the label. Hidden from assistive technology, and
 * while loading or when the button has an `nxButtonIcon`.
 */
@Directive({
  selector: '[nxButtonStartIcon]',
  host: {
    'aria-hidden': 'true',
    'data-slot': 'button-start-icon',
    '[style.display]': 'button.loading() || button.iconOnly() ? "none" : null',
  },
})
export class NxButtonStartIcon {
  protected readonly button = inject(NxButton);
}

/**
 * A decorative icon after the label. Hidden from assistive technology, and
 * while loading or when the button has an `nxButtonIcon`.
 */
@Directive({
  selector: '[nxButtonEndIcon]',
  host: {
    'aria-hidden': 'true',
    'data-slot': 'button-end-icon',
    '[style.display]': 'button.loading() || button.iconOnly() ? "none" : null',
  },
})
export class NxButtonEndIcon {
  protected readonly button = inject(NxButton);
}

/**
 * The button's text, and always its accessible name. With an `nxButtonIcon` it
 * is a hidden name; while loading it keeps its place but isn't shown.
 */
@Directive({
  selector: '[nxButtonLabel]',
  host: { 'data-slot': 'button-label', '[style]': 'style()' },
})
export class NxButtonLabel {
  private readonly button = inject(NxButton);
  protected readonly style = computed(() => {
    if (this.button.iconOnly()) return VISUALLY_HIDDEN;
    if (this.button.loading()) return { opacity: '0' };
    return undefined;
  });
}

/**
 * Shows the action is in progress. Shown only while loading, and hidden from
 * assistive technology.
 */
@Directive({
  selector: '[nxButtonLoadingIndicator]',
  host: {
    'aria-hidden': 'true',
    'data-slot': 'button-loading-indicator',
    '[style.display]': 'button.loading() ? null : "none"',
  },
})
export class NxButtonLoadingIndicator {
  protected readonly button = inject(NxButton);
}

export const NxButtonImports = [
  NxButton,
  NxButtonIcon,
  NxButtonStartIcon,
  NxButtonLabel,
  NxButtonEndIcon,
  NxButtonLoadingIndicator,
] as const;
