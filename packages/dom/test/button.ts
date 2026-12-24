import { buttonAttributes, type ButtonState } from '../src';

/** Gives `node` its attributes the way a framework does: `undefined` and `false` mean absent. */
export function setState(node: HTMLElement, state: Partial<ButtonState>) {
  const attributes = buttonAttributes(
    { disabled: false, loading: false, ...state },
    node instanceof HTMLButtonElement
  );
  for (const [name, value] of Object.entries(attributes)) {
    if (value === undefined || value === false) {
      node.removeAttribute(name);
    } else {
      node.setAttribute(name, value === true ? '' : String(value));
    }
  }
}

/** Puts a button, or a link to `#docs`, on the page. */
export function mountButton(
  tag: 'button' | 'a',
  text: string,
  state: Partial<ButtonState> = {}
) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (node instanceof HTMLAnchorElement) {
    node.href = '#docs';
  }
  setState(node, state);
  document.body.append(node);
  return node;
}
