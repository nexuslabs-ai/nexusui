import * as React from 'react';
import type { HostInstance } from 'react-native';
import { expect, fn, render, spyOn, test, waitFor } from 'react-native-harness';

import { screen, userEvent } from '@react-native-harness/ui';

import { Icon } from '../../test/icon';
import { expectVisible } from '../../test/view';
import { Button } from '../index';

function SaveButton(props: React.ComponentProps<typeof Button.Root>) {
  return (
    <Button.Root testID="save" {...props}>
      <Button.StartIcon>
        <Icon name="disk" />
      </Button.StartIcon>
      <Button.Label testID="label">Save</Button.Label>
      <Button.EndIcon>
        <Icon name="arrow" />
      </Button.EndIcon>
      <Button.LoadingIndicator>
        <Icon name="spinner" />
      </Button.LoadingIndicator>
    </Button.Root>
  );
}

async function press(testID: string) {
  await userEvent.press(await screen.findByTestId(testID));
}

/** Rounded, because Android lays out in whole pixels. */
const widthOf = (ref: React.RefObject<HostInstance | null>) =>
  Math.round(ref.current?.getBoundingClientRect().width ?? 0);

test('saving a form sends it once, however often Save is pressed, then Save works again', async () => {
  const send = fn();
  let finishSending = () => {};

  function ProfileForm() {
    const [saving, setSaving] = React.useState(false);

    async function save() {
      send();
      setSaving(true);
      await new Promise<void>((resolve) => (finishSending = resolve));
      setSaving(false);
    }

    return <SaveButton loading={saving} onPress={save} />;
  }

  const idle = { disk: true, label: true, arrow: true, spinner: false };
  // The spinner replaces what was showing.
  const saving = { disk: false, label: false, arrow: false, spinner: true };

  await render(<ProfileForm />);
  await expectVisible(idle);

  await press('save');
  await expectVisible(saving);
  await press('save');
  expect(send).toHaveBeenCalledTimes(1);

  finishSending();
  await expectVisible(idle);
  await press('save');
  expect(send).toHaveBeenCalledTimes(2);
});

test('an icon button in a toolbar shows its icon alone, then only the spinner', async () => {
  const star = <Icon name="star" />;
  const { rerender } = await render(<SaveButton icon={star} />);
  await expectVisible({ star: true, disk: false, label: false, arrow: false });

  await rerender(<SaveButton icon={star} loading />);
  await expectVisible({ star: false, label: false, spinner: true });
});

test('a design system gives each part its own style and ref', async () => {
  const root = React.createRef<HostInstance>();
  const start = React.createRef<HostInstance>();
  const label = React.createRef<HostInstance>();
  const end = React.createRef<HostInstance>();
  const spinner = React.createRef<HostInstance>();
  const button = (loading: boolean) => (
    <Button.Root ref={root} style={{ width: 200 }} loading={loading}>
      <Button.StartIcon ref={start} style={{ width: 20 }} />
      <Button.Label ref={label} style={{ width: 90 }}>
        Save
      </Button.Label>
      <Button.EndIcon ref={end} style={{ width: 30 }} />
      <Button.LoadingIndicator ref={spinner} style={{ width: 40 }} />
    </Button.Root>
  );

  const { rerender } = await render(button(false));
  await waitFor(() =>
    expect([root, start, label, end].map(widthOf)).toEqual([200, 20, 90, 30])
  );

  await rerender(button(true));
  await waitFor(() =>
    expect([root, label, spinner].map(widthOf)).toEqual([200, 90, 40])
  );
});

test('a part outside Root says where it belongs', async () => {
  const error = spyOn(console, 'error').mockImplementation(() => {});
  await render(<Button.Label>Save</Button.Label>);
  expect(String(error.mock.calls)).toContain(
    'Button.Label must be inside Button.Root.'
  );
  error.mockClear();
});
