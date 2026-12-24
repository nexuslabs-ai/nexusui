import * as React from 'react';
import {
  type BlurEvent,
  type FocusEvent,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  Text,
  type ViewStyle,
} from 'react-native';

import { Button as ButtonPrimitive } from '@nexusui-so/react-native';

import {
  borderWidth,
  color,
  icon as iconTokens,
  radius,
  typography,
} from '../../tokens';

type ButtonVariant =
  | 'default'
  | 'secondary'
  | 'error'
  | 'destructive'
  | 'outline'
  | 'dashed'
  | 'ghost'
  | 'link';

type ButtonSize = 'sm' | 'default' | 'lg';

interface Colors {
  background?: string;
  foreground: string;
  border?: string;
}

interface VariantColors extends Colors {
  /** The background while pressed. */
  pressed?: string;
  disabled: Colors;
}

const VARIANTS: Record<ButtonVariant, VariantColors> = {
  default: {
    background: color.primaryBackground,
    foreground: color.primaryForeground,
    pressed: color.primaryBackgroundActive,
    disabled: {
      background: color.primaryDisabled,
      foreground: color.primaryForeground,
    },
  },
  secondary: {
    background: color.secondaryBackground,
    foreground: color.secondaryForeground,
    pressed: color.secondaryBackgroundActive,
    disabled: {
      background: color.secondaryDisabled,
      foreground: color.disabledForeground,
    },
  },
  error: {
    foreground: color.errorSubtleForeground,
    pressed: color.errorSubtleActive,
    disabled: { foreground: color.disabledForeground },
  },
  destructive: {
    background: color.errorBackground,
    foreground: color.errorForeground,
    pressed: color.errorBackgroundActive,
    disabled: {
      background: color.errorDisabled,
      foreground: color.errorForeground,
    },
  },
  outline: {
    background: color.container,
    foreground: color.foreground,
    border: color.borderDefault,
    pressed: color.containerActive,
    disabled: {
      background: color.secondaryDisabled,
      foreground: color.disabledForeground,
      border: color.borderDisabled,
    },
  },
  dashed: {
    background: color.container,
    foreground: color.foreground,
    border: color.borderDefault,
    pressed: color.containerActive,
    disabled: {
      background: color.disabled,
      foreground: color.disabledForeground,
      border: color.borderDisabled,
    },
  },
  ghost: {
    foreground: color.foreground,
    pressed: color.containerActive,
    disabled: { foreground: color.disabledForeground },
  },
  link: {
    foreground: color.primarySubtleForeground,
    disabled: { foreground: color.disabledForeground },
  },
};

const SIZES: Record<ButtonSize, { minHeight: number; padding: number }> = {
  sm: { minHeight: 32, padding: 10 },
  default: { minHeight: 40, padding: 12 },
  lg: { minHeight: 48, padding: 14 },
};

/** With an icon alone the button is a square. A `link` is otherwise as tall as its label. */
function sizeStyle(
  size: ButtonSize,
  link: boolean,
  iconOnly: boolean
): ViewStyle | undefined {
  const { minHeight, padding } = SIZES[size];
  if (iconOnly) return { minHeight, width: minHeight };
  if (link) return undefined;
  return { minHeight, paddingHorizontal: padding };
}

/** An icon element that draws with `color`, `size` and `strokeWidth`. */
type ButtonIcon = React.ReactElement<{
  color?: string;
  size?: number;
  strokeWidth?: number;
}>;

/** Draws `icon` in the button's colour and size, unless it sets its own. */
function paintIcon(icon: ButtonIcon, foreground: string) {
  return React.cloneElement(icon, {
    color: foreground,
    ...iconTokens,
    ...icon.props,
  });
}

interface ButtonProps extends React.ComponentProps<
  typeof ButtonPrimitive.Root
> {
  variant?: ButtonVariant;
  size?: ButtonSize;

  /** Disables the button and shows `...` in place of its content. */
  loading?: boolean;

  /**
   * Shows only this icon, in a square button. The text stays as the name
   * screen readers read, and `startIcon` and `endIcon` don't show.
   */
  icon?: ButtonIcon;

  /** Decorative icon before the label. */
  startIcon?: ButtonIcon;

  /** Decorative icon after the label. */
  endIcon?: ButtonIcon;

  style?: StyleProp<ViewStyle>;
}

/**
 * Triggers an action. Icons draw in the button's colour and size, unless they
 * set their own.
 */
function Button({
  variant = 'default',
  size = 'default',
  disabled = false,
  loading = false,
  icon,
  startIcon,
  endIcon,
  children,
  style,
  onFocus,
  onBlur,
  ...props
}: ButtonProps) {
  const [focused, setFocused] = React.useState(false);
  const inactive = disabled || loading;
  const link = variant === 'link';
  const variantColors = VARIANTS[variant];
  const { background, foreground, border } = inactive
    ? variantColors.disabled
    : variantColors;
  const text = [styles.label, { color: foreground }];

  function handleFocus(event: FocusEvent) {
    setFocused(true);
    onFocus?.(event);
  }

  function handleBlur(event: BlurEvent) {
    setFocused(false);
    onBlur?.(event);
  }

  function rootStyle(state: PressableStateCallbackType): StyleProp<ViewStyle> {
    const pressed = state.pressed && !inactive;
    return [
      styles.root,
      link && styles.link,
      sizeStyle(size, link, Boolean(icon)),
      {
        backgroundColor: pressed ? variantColors.pressed : background,
        borderColor: border ?? 'transparent',
        borderStyle: variant === 'dashed' ? 'dashed' : 'solid',
      },
      pressed && !link && styles.pressed,
      focused && styles.focused,
      style,
    ];
  }

  return (
    <ButtonPrimitive.Root
      disabled={disabled}
      loading={loading}
      icon={icon && paintIcon(icon, foreground)}
      onFocus={handleFocus}
      onBlur={handleBlur}
      style={rootStyle}
      {...props}
    >
      {startIcon ? (
        <ButtonPrimitive.StartIcon>
          {paintIcon(startIcon, foreground)}
        </ButtonPrimitive.StartIcon>
      ) : null}
      <ButtonPrimitive.Label numberOfLines={1} style={text}>
        {children}
      </ButtonPrimitive.Label>
      {endIcon ? (
        <ButtonPrimitive.EndIcon>
          {paintIcon(endIcon, foreground)}
        </ButtonPrimitive.EndIcon>
      ) : null}
      <ButtonPrimitive.LoadingIndicator style={styles.indicator}>
        <Text style={text}>...</Text>
      </ButtonPrimitive.LoadingIndicator>
    </ButtonPrimitive.Root>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radius.base,
    borderWidth: borderWidth.default,
  },
  link: {
    borderWidth: 0,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
  focused: {
    outlineColor: color.focusDefault,
    outlineStyle: 'solid',
    outlineWidth: 2,
    outlineOffset: 2,
  },
  label: typography.labelDefault,
  indicator: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export { Button, type ButtonProps };
