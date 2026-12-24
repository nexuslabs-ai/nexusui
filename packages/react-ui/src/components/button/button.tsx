'use client';

import * as React from 'react';

import { Button as ButtonPrimitive } from '@nexusui-so/react';

import { cn } from '../../lib/utils';

import { type ButtonVariants, buttonVariants } from './button-variants';

interface ButtonProps
  extends
    React.ComponentProps<typeof ButtonPrimitive.Root>,
    Omit<ButtonVariants, 'iconOnly'> {
  /** Disables the button and shows `...` in place of its content. */
  loading?: boolean;

  /**
   * Shows only this icon, in a square button. The text stays as the name
   * screen readers read, and `startIcon` and `endIcon` don't show.
   */
  icon?: React.ReactNode;

  /** Decorative icon before the label. */
  startIcon?: React.ReactNode;

  /** Decorative icon after the label. */
  endIcon?: React.ReactNode;

  /**
   * Renders this element, such as `<a href="/docs" />`, with the button's
   * styles and content.
   */
  render?: React.ReactElement;
}

/**
 * Triggers an action. Renders a native `<button>`, or the `render` element.
 * A disabled link gets `aria-disabled`, leaves the tab order and ignores clicks.
 */
function Button({
  className,
  variant = 'default',
  size = 'default',
  icon,
  startIcon,
  endIcon,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive.Root
      icon={icon}
      data-variant={variant}
      data-size={size}
      className={cn(
        buttonVariants({ variant, size, iconOnly: Boolean(icon), className })
      )}
      {...props}
    >
      {startIcon ? (
        <ButtonPrimitive.StartIcon className="ui:inline-flex ui:shrink-0">
          {startIcon}
        </ButtonPrimitive.StartIcon>
      ) : null}
      <ButtonPrimitive.Label>{children}</ButtonPrimitive.Label>
      {endIcon ? (
        <ButtonPrimitive.EndIcon className="ui:inline-flex ui:shrink-0">
          {endIcon}
        </ButtonPrimitive.EndIcon>
      ) : null}
      <ButtonPrimitive.LoadingIndicator className="ui:absolute ui:left-1/2 ui:top-1/2 ui:-translate-x-1/2 ui:-translate-y-1/2">
        ...
      </ButtonPrimitive.LoadingIndicator>
    </ButtonPrimitive.Root>
  );
}

export { Button, type ButtonProps, buttonVariants };
