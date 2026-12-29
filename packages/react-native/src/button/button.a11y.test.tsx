import * as React from 'react';
import { render, test } from 'react-native-harness';

import { Icon } from '../../test/icon';
import { expectAccessibility } from '../../test/view';
import { Button } from '../index';

function SendButton(props: React.ComponentProps<typeof Button.Root>) {
  return (
    <Button.Root testID="send" {...props}>
      <Button.StartIcon>
        <Icon name="plane" />
      </Button.StartIcon>
      <Button.Label>Send {3}</Button.Label>
      <Button.EndIcon>
        <Icon name="arrow" />
      </Button.EndIcon>
      <Button.LoadingIndicator>
        <Icon name="spinner" />
      </Button.LoadingIndicator>
    </Button.Root>
  );
}

const star = <Icon name="star" />;

test('a screen reader user hears a button called Send 3, and when it is off or busy', async () => {
  const on = {
    reachable: true,
    name: 'Send 3',
    button: true,
    disabled: false,
    busy: false,
  };
  const off = { ...on, disabled: true };
  const busy = { ...off, busy: true };
  const neverHeard = { reachable: false };

  const { rerender } = await render(<SendButton />);
  await expectAccessibility('send', on);
  await expectAccessibility('plane', neverHeard);
  await expectAccessibility('arrow', neverHeard);

  await rerender(<SendButton disabled />);
  await expectAccessibility('send', off);

  await rerender(<SendButton loading />);
  await expectAccessibility('send', busy);
  await expectAccessibility('spinner', neverHeard);

  await rerender(<SendButton icon={star} />);
  await expectAccessibility('send', on);
  await expectAccessibility('star', neverHeard);

  await rerender(<SendButton icon={star} loading />);
  await expectAccessibility('send', busy);
});

test('a screen reader user follows the progress of an upload on its busy button', async () => {
  let report = (_percent: number) => {};

  function Progress() {
    const [percent, setPercent] = React.useState(0);
    React.useEffect(() => {
      report = setPercent;
    }, []);
    return `${percent}%`;
  }

  await render(
    <Button.Root testID="upload" loading>
      <Button.Label>
        Uploading <Progress />
      </Button.Label>
    </Button.Root>
  );
  await expectAccessibility('upload', { name: 'Uploading 0%', busy: true });

  report(45);
  await expectAccessibility('upload', { name: 'Uploading 45%', busy: true });
});
