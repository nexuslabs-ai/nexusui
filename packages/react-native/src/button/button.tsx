import * as React from 'react';
import {
  type HostInstance,
  Pressable,
  Text,
  type TextStyle,
  View,
} from 'react-native';

// Unlike `ViewProps` and `TextProps`, these include `ref`.
type ViewProps = React.ComponentProps<typeof View>;
type TextProps = React.ComponentProps<typeof Text>;

interface ButtonContextValue {
  loading: boolean;
  /** Root has an `icon`, so it shows alone. */
  iconOnly: boolean;
  setName: (name: string) => void;
}

const ButtonContext = React.createContext<ButtonContextValue | null>(null);

function useButton(part: string) {
  const button = React.use(ButtonContext);
  if (!button) throw new Error(`Button.${part} must be inside Button.Root.`);
  return button;
}

interface RootProps extends Omit<
  React.ComponentProps<typeof Pressable>,
  'children' | 'disabled'
> {
  disabled?: boolean;
  /** Shows the action is in progress. Implies `disabled`. */
  loading?: boolean;
  /**
   * Shows this icon alone. The label becomes a name only assistive technology
   * reads, and StartIcon and EndIcon don't render.
   */
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

/** The pressable element. */
function Root({
  disabled = false,
  loading = false,
  icon,
  focusable,
  children,
  ...props
}: RootProps) {
  const [name, setName] = React.useState('');
  const iconOnly = Boolean(icon);
  const inactive = disabled || loading;

  return (
    <ButtonContext value={{ loading, iconOnly, setName }}>
      <Pressable
        accessibilityRole="button"
        // Android names a button by the text inside it, except while it is busy.
        accessibilityLabel={loading ? name : undefined}
        aria-busy={loading}
        {...props}
        disabled={inactive}
        focusable={!inactive && focusable !== false}
      >
        {iconOnly && !loading ? <View aria-hidden>{icon}</View> : null}
        {children}
      </Pressable>
    </ButtonContext>
  );
}

/**
 * A decorative icon before the label. Hidden from assistive technology, and
 * removed while loading or when Root has an `icon`.
 */
function StartIcon(props: ViewProps) {
  const { loading, iconOnly } = useButton('StartIcon');
  if (loading || iconOnly) return null;
  return <View aria-hidden {...props} />;
}

/**
 * A decorative icon after the label. Hidden from assistive technology, and
 * removed while loading or when Root has an `icon`.
 */
function EndIcon(props: ViewProps) {
  const { loading, iconOnly } = useButton('EndIcon');
  if (loading || iconOnly) return null;
  return <View aria-hidden {...props} />;
}

const VISUALLY_HIDDEN: TextStyle = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  opacity: 0,
};

function labelStyle({ loading, iconOnly }: ButtonContextValue) {
  if (iconOnly) return VISUALLY_HIDDEN;
  if (loading) return { opacity: 0 };
  return undefined;
}

/**
 * The button's text, and always its accessible name. With an `icon` it is a
 * hidden name; while loading it keeps its place but isn't shown.
 */
function Label({ onTextLayout, style, ...props }: TextProps) {
  const button = useButton('Label');
  return (
    <Text
      {...props}
      // Runs when the text changes, even if only a component inside it renders.
      onTextLayout={(event) => {
        const text = event.currentTarget as HostInstance;
        button.setName(text.textContent);
        onTextLayout?.(event);
      }}
      style={[labelStyle(button), style]}
    />
  );
}

/** Shows the action is in progress. Present only while loading, and hidden from assistive technology. */
function LoadingIndicator(props: ViewProps) {
  const { loading } = useButton('LoadingIndicator');
  if (!loading) return null;
  return <View aria-hidden {...props} />;
}

export { EndIcon, Label, LoadingIndicator, Root, StartIcon };
export type { RootProps };
