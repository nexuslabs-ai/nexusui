import * as React from 'react';

import { useComposedRefs } from './compose-refs.js';

type Props = Record<string, unknown>;

const EVENT_HANDLER = /^on[A-Z]/;

/**
 * One prop of a part rendered as another element. The element's value wins,
 * except that both event handlers run, class names join, styles merge, and the
 * part's children replace the element's.
 */
function mergeProp(name: string, part: unknown, element: unknown): unknown {
  if (part === undefined) return element;
  if (element === undefined) return part;
  if (name === 'children') return part;
  if (name === 'className') return `${part} ${element}`;
  if (name === 'style') return { ...(part as object), ...(element as object) };
  if (
    EVENT_HANDLER.test(name) &&
    typeof part === 'function' &&
    typeof element === 'function'
  ) {
    return (...args: unknown[]) => {
      element(...args);
      part(...args);
    };
  }
  return element;
}

function mergeProps(part: Props, element: Props): Props {
  const merged: Props = { ...part };
  for (const [name, value] of Object.entries(element)) {
    merged[name] = mergeProp(name, part[name], value);
  }
  return merged;
}

/**
 * Renders a part as `tag`, or as `render` when the caller passes an element,
 * such as `<a href="/docs" />`. The part's props and ref are merged onto that
 * element, and the part's children go inside it.
 */
export function useRender(
  tag: keyof React.JSX.IntrinsicElements,
  render: React.ReactElement | undefined,
  { ref, ...props }: Props & { ref?: React.Ref<HTMLElement> }
): React.ReactElement {
  const element = render as React.ReactElement<Props> | undefined;
  const elementRef = element?.props.ref as React.Ref<HTMLElement> | undefined;
  const composedRef = useComposedRefs(ref, elementRef);

  if (!element) return React.createElement(tag, { ...props, ref: composedRef });
  return React.cloneElement(element, {
    ...mergeProps(props, element.props),
    ref: composedRef,
  });
}
