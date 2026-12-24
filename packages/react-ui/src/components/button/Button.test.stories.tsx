import { DownloadSimpleIcon, StarIcon } from '@phosphor-icons/react/ssr';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';

import { expectHeightPinned } from '../../stories/support/story-height-test-utils';

import { Button } from './button';
import buttonMeta, {
  DisabledAsLink,
  IconOnlyLoading,
  IconOnlyName,
  IconOnlySizes,
  KeyboardInteraction,
  Loading,
} from './Button.stories';

const meta: Meta<typeof Button> = {
  ...buttonMeta,
  title: 'Tests/Button',
};

export default meta;
type Story = StoryObj<typeof Button>;

export const LinkStyle: Story = {
  render: () => (
    <Button variant="link" data-testid="button-link">
      Link
    </Button>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Link' });

    await expect(button).toHaveClass('ui:underline-offset-4');
    await expect(button).toHaveClass('ui:hover:underline');
    await expect(button).toHaveClass('ui:border-0');
    await expect(button).toHaveClass('ui:p-0!');
    await expect(button).not.toHaveClass('ui:hover:bg-primary-subtle-hover');
    await expectHeightPinned(canvas, 'button-link', 20);
  },
};

// The square each `size` gives an icon-only button, in px.
const ICON_ONLY_SQUARES = [32, 40, 48];

export const IconOnlySizesSquare: Story = {
  ...IconOnlySizes,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const buttons = canvas.getAllByRole('button');

    await expect(buttons).toHaveLength(ICON_ONLY_SQUARES.length);
    for (const [index, button] of buttons.entries()) {
      const { width, height } = button.getBoundingClientRect();
      await expect(height).toBe(ICON_ONLY_SQUARES[index]);
      await expect(width).toBe(height);
    }
  },
};

export const IconOnlyNameHidden: Story = {
  ...IconOnlyName,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Download' });
    const label = within(button).getByText('Download');

    const { width, height } = label.getBoundingClientRect();
    await expect(width).toBeLessThanOrEqual(1);
    await expect(height).toBeLessThanOrEqual(1);
  },
};

export const IconOnlyLoadingSquare: Story = {
  ...IconOnlyLoading,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Download' });
    const { width, height } = button.getBoundingClientRect();

    const label = within(button).getByText('Download');
    await expect(label.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    await expect(width).toBe(height);
  },
};

// The icon sits in the middle of an icon-only button.
export const IconOnlyIconCentred: Story = {
  ...IconOnlySizes,
  play: async ({ canvasElement }) => {
    for (const button of within(canvasElement).getAllByRole('button')) {
      const box = button.getBoundingClientRect();
      const icon = button.querySelector('svg')!.getBoundingClientRect();
      await expect(icon.top - box.top).toBeCloseTo(box.bottom - icon.bottom, 0);
      await expect(icon.left - box.left).toBeCloseTo(box.right - icon.right, 0);
    }
  },
};

export const IconSize: Story = {
  render: () => (
    <div className="ui:flex ui:flex-col ui:items-start ui:gap-3">
      <div className="ui:flex ui:items-center ui:gap-2">
        <Button size="sm" startIcon={<DownloadSimpleIcon />}>
          Download
        </Button>
        <Button size="sm" icon={<StarIcon />}>
          Add to favorites
        </Button>
      </div>
      <div className="ui:flex ui:items-center ui:gap-2">
        <Button startIcon={<DownloadSimpleIcon />}>Download</Button>
        <Button icon={<StarIcon />}>Add to favorites</Button>
      </div>
      <div className="ui:flex ui:items-center ui:gap-2">
        <Button size="lg" startIcon={<DownloadSimpleIcon />}>
          Download
        </Button>
        <Button size="lg" icon={<StarIcon />}>
          Add to favorites
        </Button>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const icons = canvasElement.querySelectorAll('button svg');
    await expect(icons).toHaveLength(canvas.getAllByRole('button').length);
    // Icons are 16px at every Button size.
    for (const svg of icons) {
      const { width, height } = svg.getBoundingClientRect();
      await expect(width).toBe(16);
      await expect(height).toBe(16);
    }
  },
};

// A start icon, or losing it while loading, doesn't move a button in its line.
export const InlineButtonsAligned: Story = {
  render: () => (
    <div>
      <Button>Back</Button> <Button startIcon={<StarIcon />}>Save</Button>{' '}
      <Button loading startIcon={<StarIcon />}>
        Send
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const back = canvas.getByRole('button', { name: 'Back' });
    const { top } = back.getBoundingClientRect();

    for (const name of ['Save', 'Send']) {
      const button = canvas.getByRole('button', { name });
      await expect(button.getBoundingClientRect().top).toBe(top);
    }
  },
};

export const LoadingLabelHidden: Story = {
  ...Loading,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Submitting' });

    const label = button.querySelector<HTMLElement>(
      '[data-slot="button-label"]'
    )!;
    await expect(getComputedStyle(label).opacity).toBe('0');
  },
};

export const KeyboardInteractionFocusRing: Story = {
  ...KeyboardInteraction,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button');

    await userEvent.tab();
    await expect(button).toHaveFocus();

    // The ring is a real outline with a transparent 2px gap, so the gap shows
    // whatever surface the button sits on rather than an opaque page-background
    // band painted by a box-shadow.
    const focusStyles = getComputedStyle(button);
    await expect(focusStyles.outlineOffset).toBe('2px');
    await expect(focusStyles.outlineStyle).toBe('solid');
    await expect(focusStyles.outlineWidth).toBe('2px');
    await expect(focusStyles.boxShadow).toBe('none');
  },
};

export const DisabledAsLinkStyle: Story = {
  ...DisabledAsLink,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link');

    // The `aria-disabled:pointer-events-none` class is what stops a click.
    await expect(link).toHaveClass('ui:aria-disabled:pointer-events-none');
    await expect(link).toHaveClass('ui:aria-disabled:opacity-100');
    await expect(link).toHaveClass('ui:aria-disabled:bg-primary-disabled');
  },
};
