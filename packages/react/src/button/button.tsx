'use client';

import * as React from 'react';

import {
  blockDisabledClicks,
  buttonAttributes,
  VISUALLY_HIDDEN,
} from '@nexusui-so/dom';

import { useComposedRefs } from '../lib/compose-refs.js';
import { useRender } from '../lib/use-render.js';

interface ButtonContextValue {
  loading: boolean;
  /** Root has an `icon`, so it shows alone. */
  iconOnly: boolean;
}

const ButtonContext = React.createContext<ButtonContextValue | null>(null);

function useButton(part: string) {
  const button = React.use(ButtonContext);
  if (!button) throw new Error(`Button.${part} must be inside Button.Root.`);
  return button;
}

function blockClicksRef(node: HTMLElement | null) {
  return node ? blockDisabledClicks(node) : undefined;
}

interface RootProps extends React.ComponentProps<'button'> {
  /** Shows the action is in progress. Implies `disabled`. */
  loading?: boolean;
  /**
   * Shows this icon alone. The label becomes a name only assistive technology
   * reads, and StartIcon and EndIcon don't render.
   */
  icon?: React.ReactNode;
  /** Renders this element, such as `<a href="/docs" />`, in place of the `<button>`. */
  render?: React.ReactElement;
}

/** The pressable element: a native `<button>`, or the `render` element. */
function Root({
  disabled = false,
  loading = false,
  icon,
  render,
  type = 'button',
  tabIndex,
  ref,
  children,
  ...props
}: RootProps) {
  const iconOnly = Boolean(icon);
  const native = render === undefined || render.type === 'button';
  const attributes = buttonAttributes({ disabled, loading }, native);
  const composedRef = useComposedRefs<HTMLButtonElement>(ref, blockClicksRef);

  const element = useRender('button', render, {
    'data-slot': 'button',
    ...attributes,
    ...props,
    type: native ? type : undefined,
    tabIndex: attributes.tabIndex ?? tabIndex,
    ref: composedRef,
    children: iconOnly ? (
      <>
        {loading ? null : (
          <span aria-hidden="true" data-slot="button-icon">
            {icon}
          </span>
        )}
        {children}
      </>
    ) : (
      children
    ),
  });

  return <ButtonContext value={{ loading, iconOnly }}>{element}</ButtonContext>;
}

/**
 * A decorative icon before the label. Hidden from assistive technology, and
 * removed while loading or when Root has an `icon`.
 */
function StartIcon(props: React.ComponentProps<'span'>) {
  const { loading, iconOnly } = useButton('StartIcon');
  if (loading || iconOnly) return null;
  return <span aria-hidden="true" data-slot="button-start-icon" {...props} />;
}

/**
 * A decorative icon after the label. Hidden from assistive technology, and
 * removed while loading or when Root has an `icon`.
 */
function EndIcon(props: React.ComponentProps<'span'>) {
  const { loading, iconOnly } = useButton('EndIcon');
  if (loading || iconOnly) return null;
  return <span aria-hidden="true" data-slot="button-end-icon" {...props} />;
}

function labelStyle({ loading, iconOnly }: ButtonContextValue) {
  if (iconOnly) return VISUALLY_HIDDEN;
  if (loading) return { opacity: 0 };
  return undefined;
}

/**
 * The button's text, and always its accessible name. With an `icon` it is a
 * hidden name; while loading it keeps its place but isn't shown.
 */
function Label({ style, ...props }: React.ComponentProps<'span'>) {
  const button = useButton('Label');
  return (
    <span
      data-slot="button-label"
      {...props}
      style={{ ...labelStyle(button), ...style }}
    />
  );
}

/** Shows the action is in progress. Present only while loading, and hidden from assistive technology. */
function LoadingIndicator(props: React.ComponentProps<'span'>) {
  const { loading } = useButton('LoadingIndicator');
  if (!loading) return null;
  return (
    <span aria-hidden="true" data-slot="button-loading-indicator" {...props} />
  );
}

export { EndIcon, Label, LoadingIndicator, Root, StartIcon };
export type { RootProps };
