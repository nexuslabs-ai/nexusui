import * as React from 'react';

type PossibleRef<T> = React.Ref<T> | undefined;

/** Points `ref` at `node`, and returns how to undo it. */
function attach<T>(ref: PossibleRef<T>, node: T | null) {
  if (typeof ref !== 'function') {
    if (ref) ref.current = node;
    return () => {
      if (ref) ref.current = null;
    };
  }
  const cleanup = ref(node);
  return typeof cleanup === 'function' ? cleanup : () => ref(null);
}

/** One ref that sets two, since an element takes only one. */
export function useComposedRefs<T>(
  first: PossibleRef<T>,
  second: PossibleRef<T>
): React.RefCallback<T> {
  return React.useCallback(
    (node: T | null) => {
      const detachFirst = attach(first, node);
      const detachSecond = attach(second, node);
      return () => {
        detachFirst();
        detachSecond();
      };
    },
    [first, second]
  );
}
