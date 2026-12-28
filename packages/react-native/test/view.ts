import { NativeModules } from 'react-native';
import { expect, waitFor } from 'react-native-harness';

/** What a screen reader and a keyboard are given for one element. */
interface Accessibility {
  /** A screen reader can move to it. */
  reachable: boolean;
  name: string;
  button: boolean;
  disabled: boolean;
  busy: boolean;
  /**
   * A keyboard can move to it. Android only, because React Native tells iOS
   * that every button is focusable, even one that is off.
   */
  focusable: boolean;
}

interface ViewReader {
  /** Nothing when no view on screen has this `testID`. */
  read(testID: string): Promise<(Accessibility & { visible: boolean }) | null>;
}

const { read } = NativeModules.ViewReader as ViewReader;

/** Waits until each element, by `testID`, can be seen or not. */
export async function expectVisible(expected: Record<string, boolean>) {
  await waitFor(async () => {
    const actual: Record<string, boolean> = {};
    for (const testID of Object.keys(expected)) {
      actual[testID] = (await read(testID))?.visible ?? false;
    }
    expect(actual).toEqual(expected);
  });
}

/** Waits until assistive technology is given `expected` for the element with `testID`. */
export async function expectAccessibility(
  testID: string,
  expected: Partial<Accessibility>
) {
  await waitFor(async () => expect(await read(testID)).toMatchObject(expected));
}
