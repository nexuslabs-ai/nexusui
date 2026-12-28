import { render, test } from 'react-native-harness';

import { expectAccessibility } from '../../test/view';
import { Button } from '../index';

test('a keyboard user moves past a button that is off or busy', async () => {
  const save = (state: { disabled?: boolean; loading?: boolean }) => (
    <Button.Root testID="save" {...state}>
      <Button.Label>Save</Button.Label>
    </Button.Root>
  );

  const { rerender } = await render(save({}));
  await expectAccessibility('save', { focusable: true });

  await rerender(save({ disabled: true }));
  await expectAccessibility('save', { focusable: false });

  await rerender(save({ loading: true }));
  await expectAccessibility('save', { focusable: false });
});
