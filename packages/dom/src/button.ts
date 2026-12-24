export interface ButtonState {
  disabled: boolean;
  /** The action is in progress. Implies `disabled`. */
  loading: boolean;
}

/**
 * Button's state as attributes, where `undefined` means absent. `native` is a
 * `<button>`. Any other element, such as a link, can't take `disabled`, so it
 * gets `aria-disabled` and leaves the focus order instead.
 */
export function buttonAttributes(
  { disabled, loading }: ButtonState,
  native: boolean
) {
  const inactive = disabled || loading;
  const inactiveLink = inactive && !native;
  return {
    disabled: inactive && native,
    tabIndex: inactiveLink ? -1 : undefined,
    'aria-disabled': inactiveLink ? 'true' : undefined,
    'aria-busy': loading ? 'true' : undefined,
    'data-disabled': inactive ? '' : undefined,
    'data-loading': loading ? '' : undefined,
  };
}

/**
 * Cancels clicks on `node` while it has `data-disabled`, before any other
 * listener runs. A native button does this itself, but a link still navigates.
 * A middle-click, which opens a link in a new tab, fires `auxclick`. Returns
 * the cleanup.
 */
export function blockDisabledClicks(node: HTMLElement): () => void {
  const onClick = (event: MouseEvent) => {
    if (!node.hasAttribute('data-disabled')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  node.addEventListener('click', onClick, true);
  node.addEventListener('auxclick', onClick, true);
  return () => {
    node.removeEventListener('click', onClick, true);
    node.removeEventListener('auxclick', onClick, true);
  };
}
