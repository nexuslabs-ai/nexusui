import { View } from 'react-native';

/** An icon with a name of its own, which must never reach a screen reader. */
export function Icon({ name }: { name: string }) {
  return (
    <View
      testID={name}
      accessible
      accessibilityLabel={name}
      // Keeps an unstyled view on Android, which otherwise drops it.
      collapsable={false}
      style={{ width: 16, height: 16 }}
    />
  );
}
