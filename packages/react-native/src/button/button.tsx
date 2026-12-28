import * as React from 'react';
import { Pressable, Text, type TextStyle, View } from 'react-native';

// Unlike `ViewProps` and `TextProps`, these include `ref`.
type ViewProps = React.ComponentProps<typeof View>;
type TextProps = React.ComponentProps<typeof Text>;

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

interface WithChildren {
  children?: React.ReactNode;
}

/** All the text in `node`, or nothing when a component in it decides its own text. */
function plainText(node: React.ReactNode): string | undefined {
  let text = '';
  for (const child of React.Children.toArray(node)) {
    if (!React.isValidElement<WithChildren>(child)) {
      text += String(child);
      continue;
    }
    if (child.type !== Text && child.type !== React.Fragment) return undefined;
    const inner = plainText(child.props.children);
    if (inner === undefined) return undefined;
    text += inner;
  }
  return text;
}

/** What the Label part among `children` says. */
function labelText(children: React.ReactNode): string | undefined {
  for (const child of React.Children.toArray(children)) {
    if (!React.isValidElement<WithChildren>(child)) continue;
    const inner = child.props.children;
    const text = child.type === Label ? plainText(inner) : labelText(inner);
    if (text) return text;
  }
  return undefined;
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

/**
 * The pressable element. It takes the Label's text as its name, because
 * Android names a busy view by its busy state alone.
 */
function Root({
  disabled = false,
  loading = false,
  icon,
  focusable,
  children,
  ...props
}: RootProps) {
  const iconOnly = Boolean(icon);
  const inactive = disabled || loading;

  return (
    <ButtonContext value={{ loading, iconOnly }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={labelText(children)}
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
function Label({ style, ...props }: TextProps) {
  const button = useButton('Label');
  return <Text {...props} style={[labelStyle(button), style]} />;
}

/** Shows the action is in progress. Present only while loading, and hidden from assistive technology. */
function LoadingIndicator(props: ViewProps) {
  const { loading } = useButton('LoadingIndicator');
  if (!loading) return null;
  return <View aria-hidden {...props} />;
}

export { EndIcon, Label, LoadingIndicator, Root, StartIcon };
export type { RootProps };
