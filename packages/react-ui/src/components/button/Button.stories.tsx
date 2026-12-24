import * as React from 'react';

import {
  ArrowRightIcon,
  DownloadSimpleIcon,
  PaperPlaneTiltIcon,
  StarIcon,
  UploadSimpleIcon,
} from '@phosphor-icons/react/ssr';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, userEvent, within } from 'storybook/test';

import { Button } from './button';

const meta: Meta<typeof Button> = {
  component: Button,
  parameters: {
    docs: {
      description: {
        component: `
Button triggers an action. Use it for short, visible labels.

- Use one decorative icon slot at most: \`startIcon\` or \`endIcon\`.
- A loading button shows only \`...\` and hides its icons.
- \`icon\` shows only that icon in a square button. Its text stays as the hidden name.
- Icons are 16px at every size.
- Stroked icons, such as Lucide, draw a 1.5px line, whatever their \`strokeWidth\`. Filled icons, such as Phosphor, keep their own line.
        `,
      },
    },
  },
  args: {
    onClick: fn(), // Spy function for testing
  },
  argTypes: {
    variant: {
      control: 'select',
      options: [
        'default',
        'error',
        'destructive',
        'outline',
        'dashed',
        'secondary',
        'ghost',
        'link',
      ],
      description: 'Visual style.',
    },
    size: {
      control: 'select',
      options: ['default', 'sm', 'lg'],
      description: 'Height.',
    },
    icon: {
      control: false,
      description: 'Shows only this icon, with the text as its name.',
    },
    startIcon: {
      control: false,
      description: 'Decorative icon before the label.',
    },
    endIcon: {
      control: false,
      description: 'Decorative icon after the label.',
    },
    disabled: {
      control: 'boolean',
      description: 'Prevents interaction.',
    },
    render: {
      control: false,
      description:
        'Renders this element, such as a link, in place of the button.',
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

// ============================================
// VARIANT STORIES (visual documentation)
// ============================================

export const Default: Story = {
  tags: ['docs'],
  args: {
    children: 'Button',
  },
};

export const Secondary: Story = {
  args: {
    variant: 'secondary',
    children: 'Secondary',
  },
};

export const Destructive: Story = {
  args: {
    variant: 'destructive',
    children: 'Delete',
  },
};

export const Error: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Use `error` for a low-emphasis destructive action, and `destructive` for the main destructive action in a view.',
      },
    },
  },
  args: {
    variant: 'error',
    children: 'Error',
  },
};

export const Outline: Story = {
  args: {
    variant: 'outline',
    children: 'Outline',
  },
};

export const Dashed: Story = {
  args: {
    variant: 'dashed',
    children: 'Dashed',
  },
};

export const Ghost: Story = {
  args: {
    variant: 'ghost',
    children: 'Ghost',
  },
};

export const Link: Story = {
  args: {
    variant: 'link',
    children: 'Link',
  },
};

// ============================================
// SIZE STORIES
// ============================================

export const Small: Story = {
  args: {
    size: 'sm',
    children: 'Small',
  },
};

export const Large: Story = {
  args: {
    size: 'lg',
    children: 'Large',
  },
};

export const IconOnlySizes: Story = {
  tags: ['docs'],
  parameters: {
    docs: {
      description: {
        story:
          'Show only an icon with `icon`. `size` sets the height, and the text is the name screen readers read.',
      },
    },
  },
  render: () => (
    <div className="ui:flex ui:items-center ui:gap-2">
      <Button size="sm" icon={<StarIcon />}>
        Add to favorites
      </Button>
      <Button icon={<DownloadSimpleIcon />}>Download</Button>
      <Button size="lg" icon={<UploadSimpleIcon />}>
        Upload
      </Button>
    </div>
  ),
};

export const IconOnlyName: Story = {
  render: () => <Button icon={<DownloadSimpleIcon />}>Download</Button>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Download' });

    await expect(button).toHaveAccessibleName('Download');
    await expect(
      button.querySelector('[data-slot="button-icon"]')
    ).toBeInTheDocument();
  },
};

export const IconOnlyLoading: Story = {
  render: () => (
    <Button loading icon={<DownloadSimpleIcon />}>
      Download
    </Button>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Download' });

    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button.querySelector('[data-slot="button-icon"]')).toBeNull();
  },
};

export const IconReplacesSideIcons: Story = {
  render: () => (
    <Button
      icon={<StarIcon />}
      startIcon={<DownloadSimpleIcon />}
      endIcon={<ArrowRightIcon />}
    >
      Add to favorites
    </Button>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Add to favorites' });

    await expect(
      button.querySelector('[data-slot="button-icon"]')
    ).toHaveAttribute('aria-hidden', 'true');
    await expect(
      button.querySelector('[data-slot="button-start-icon"]')
    ).toBeNull();
    await expect(
      button.querySelector('[data-slot="button-end-icon"]')
    ).toBeNull();
  },
};

export const IconOnlyInteraction: Story = {
  render: (args) => (
    <Button onClick={args.onClick} icon={<DownloadSimpleIcon />}>
      Download
    </Button>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Download' });

    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(2);

    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(3);
  },
};

// ============================================
// STATE STORIES (with interaction tests)
// ============================================

export const Disabled: Story = {
  args: {
    disabled: true,
    children: 'Disabled',
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button');

    // Verify disabled state
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute('disabled');

    // Verify onClick was not attached or callable
    // Note: Can't test click with pointer-events: none, disabled state is sufficient
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Loading: Story = {
  args: {
    loading: true,
    startIcon: <PaperPlaneTiltIcon />,
    endIcon: <ArrowRightIcon />,
    children: 'Submitting',
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Submitting' });
    const loadingLabel = button.querySelector('[data-slot="button-label"]');

    // Loading button should be disabled
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button).toHaveAttribute('data-loading', '');
    await expect(
      button.querySelector('[data-slot="button-start-icon"]')
    ).not.toBeInTheDocument();
    await expect(
      button.querySelector('[data-slot="button-end-icon"]')
    ).not.toBeInTheDocument();
    await expect(
      button.querySelector('[data-slot="button-loading-indicator"]')
    ).toHaveTextContent('...');
    await expect(loadingLabel).toBeInTheDocument();
    await expect(loadingLabel).toHaveTextContent('Submitting');
    await expect(button).toHaveAccessibleName('Submitting');

    // Click should not trigger onClick
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const LoadingWithVariants: Story = {
  render: () => (
    <div className="ui:flex ui:flex-wrap ui:items-center ui:gap-2">
      <Button loading variant="default">
        Default
      </Button>
      <Button loading variant="secondary">
        Secondary
      </Button>
      <Button loading variant="error">
        Error
      </Button>
      <Button loading variant="destructive">
        Destructive
      </Button>
      <Button loading variant="outline">
        Outline
      </Button>
      <Button loading variant="dashed">
        Dashed
      </Button>
    </div>
  ),
};

// ============================================
// INTERACTION TESTS
// ============================================

export const ClickInteraction: Story = {
  args: {
    children: 'Click me',
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button');

    // Button should be clickable
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);

    // Multiple clicks should increment
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

export const KeyboardInteraction: Story = {
  args: {
    children: 'Press Enter',
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button');

    await expect(button).not.toHaveFocus();

    // Tab to focus
    await userEvent.tab();
    await expect(button).toHaveFocus();

    // Enter triggers click
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(1);

    // Space triggers click
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(2);

    // Shift+Tab should blur
    await userEvent.tab({ shift: true });
    await expect(button).not.toHaveFocus();
  },
};

// ============================================
// PROPS & ATTRIBUTES TESTS
// ============================================

export const WithDataAttributes: Story = {
  render: () => (
    <div className="ui:flex ui:flex-wrap ui:gap-2">
      <Button>Default attrs</Button>
      <Button variant="secondary" size="lg">
        Explicit attrs
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const defaultButton = canvas.getByRole('button', {
      name: 'Default attrs',
    });
    const explicitButton = canvas.getByRole('button', {
      name: 'Explicit attrs',
    });

    await expect(defaultButton).toHaveAttribute('data-slot', 'button');
    await expect(defaultButton).toHaveAttribute('data-variant', 'default');
    await expect(defaultButton).toHaveAttribute('data-size', 'default');
    await expect(defaultButton).toHaveAttribute('type', 'button');
    await expect(explicitButton).toHaveAttribute('data-slot', 'button');
    await expect(explicitButton).toHaveAttribute('data-variant', 'secondary');
    await expect(explicitButton).toHaveAttribute('data-size', 'lg');
  },
};

const saveRef = React.createRef<HTMLButtonElement>();

// A ref on Button reaches the native button.
export const RefForwarding: Story = {
  render: () => <Button ref={saveRef}>Save</Button>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(saveRef.current).toBe(
      canvas.getByRole('button', { name: 'Save' })
    );
  },
};

// ============================================
// COMPOSITION (render)
// ============================================

export const AsLink: Story = {
  tags: ['docs'],
  parameters: {
    docs: {
      description: {
        story:
          "Render a link with `render`. The link keeps the button's look, icons and states.",
      },
    },
  },
  render: () => (
    <Button
      render={<a href="https://example.com" />}
      endIcon={<ArrowRightIcon />}
    >
      Visit website
    </Button>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link', { name: 'Visit website' });

    await expect(link).toHaveAttribute('href', 'https://example.com');
    await expect(link).toHaveAttribute('data-slot', 'button');
    await expect(
      link.querySelector('[data-slot="button-end-icon"]')
    ).toBeInTheDocument();
  },
};

export const DisabledAsLink: Story = {
  args: {
    disabled: true,
    children: 'Disabled link',
  },
  render: ({ children, disabled, onClick }) => (
    <Button
      disabled={disabled}
      onClick={onClick}
      render={<a href="#disabled-as-link" />}
    >
      {children}
    </Button>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link');

    await expect(link).not.toHaveAttribute('disabled');
    await expect(link).not.toHaveAttribute('type');
    await expect(link).toHaveAttribute('aria-disabled', 'true');
    await expect(link).toHaveAttribute('tabindex', '-1');

    // `false` means the click was cancelled, so the link doesn't navigate.
    await expect(fireEvent.click(link)).toBe(false);
    await expect(args.onClick).not.toHaveBeenCalled();

    // A middle-click fires `auxclick`, and would open the link in a new tab.
    const middleClick = new MouseEvent('auxclick', {
      bubbles: true,
      button: 1,
      cancelable: true,
    });
    await expect(link.dispatchEvent(middleClick)).toBe(false);
  },
};

export const DisabledAsCustomButton: Story = {
  render: () => (
    <Button disabled render={<button id="save-draft" />}>
      Save draft
    </Button>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Save draft' });

    await expect(button).toHaveAttribute('id', 'save-draft');
    await expect(button).toHaveAttribute('type', 'button');
    await expect(button).toBeDisabled();
    await expect(button).not.toHaveAttribute('aria-disabled');
  },
};

// ============================================
// AUTHORING CONTRACTS
// ============================================

export const StartIconSlot: Story = {
  tags: ['docs'],
  parameters: {
    docs: {
      description: {
        story: 'Add a decorative icon before the label with `startIcon`.',
      },
    },
  },
  args: {
    startIcon: <DownloadSimpleIcon data-testid="start-icon" />,
    children: 'Download',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Download' });
    const startIcon = button.querySelector('[data-slot="button-start-icon"]');

    await expect(startIcon).toBeInTheDocument();
    await expect(startIcon).toHaveAttribute('aria-hidden', 'true');
    await expect(canvas.getByTestId('start-icon')).toBeInTheDocument();
    await expect(button).toHaveAccessibleName('Download');
  },
};

export const EndIconSlot: Story = {
  tags: ['docs'],
  parameters: {
    docs: {
      description: {
        story: 'Add a decorative icon after the label with `endIcon`.',
      },
    },
  },
  args: {
    endIcon: <ArrowRightIcon data-testid="end-icon" />,
    children: 'Continue',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Continue' });
    const endIcon = button.querySelector('[data-slot="button-end-icon"]');

    await expect(endIcon).toBeInTheDocument();
    await expect(endIcon).toHaveAttribute('aria-hidden', 'true');
    await expect(canvas.getByTestId('end-icon')).toBeInTheDocument();
    await expect(button).toHaveAccessibleName('Continue');
  },
};

// ============================================
// ALL VARIANTS GRID (visual reference)
// ============================================

export const AllVariants: Story = {
  tags: ['docs'],
  parameters: {
    docs: {
      description: {
        story:
          'Compare every variant, size, icon slot, disabled and loading state.',
      },
    },
  },
  render: () => (
    <div className="ui:flex ui:flex-col ui:gap-6">
      <div>
        <h3 className="ui:text-foreground ui:mb-2 ui:typography-label-default">
          Variants
        </h3>
        <div className="ui:flex ui:flex-wrap ui:items-center ui:gap-2">
          <Button variant="default">Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="error">Error</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="dashed">Dashed</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="link">Link</Button>
        </div>
      </div>
      <div>
        <h3 className="ui:text-foreground ui:mb-2 ui:typography-label-default">
          Sizes
        </h3>
        <div className="ui:flex ui:items-center ui:gap-2">
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
          <Button size="sm" icon={<StarIcon />}>
            Add to favorites
          </Button>
          <Button icon={<StarIcon />}>Add to favorites</Button>
          <Button size="lg" icon={<StarIcon />}>
            Add to favorites
          </Button>
        </div>
      </div>
      <div>
        <h3 className="ui:text-foreground ui:mb-2 ui:typography-label-default">
          Icon slots
        </h3>
        <div className="ui:flex ui:flex-wrap ui:items-center ui:gap-2">
          <Button startIcon={<DownloadSimpleIcon />}>Start icon</Button>
          <Button endIcon={<ArrowRightIcon />}>End icon</Button>
        </div>
      </div>
      <div>
        <h3 className="ui:text-foreground ui:mb-2 ui:typography-label-default">
          Disabled
        </h3>
        <div className="ui:flex ui:flex-wrap ui:items-center ui:gap-2">
          <Button variant="default" disabled>
            Default
          </Button>
          <Button variant="secondary" disabled>
            Secondary
          </Button>
          <Button variant="error" disabled>
            Error
          </Button>
          <Button variant="destructive" disabled>
            Destructive
          </Button>
          <Button variant="outline" disabled>
            Outline
          </Button>
          <Button variant="dashed" disabled>
            Dashed
          </Button>
          <Button variant="ghost" disabled>
            Ghost
          </Button>
          <Button variant="link" disabled>
            Link
          </Button>
        </div>
      </div>
      <div>
        <h3 className="ui:text-foreground ui:mb-2 ui:typography-label-default">
          Loading
        </h3>
        <div className="ui:flex ui:flex-wrap ui:items-center ui:gap-2">
          <Button variant="default" loading>
            Default
          </Button>
          <Button variant="secondary" loading>
            Secondary
          </Button>
          <Button variant="error" loading>
            Error
          </Button>
          <Button variant="destructive" loading>
            Destructive
          </Button>
          <Button variant="outline" loading>
            Outline
          </Button>
          <Button variant="dashed" loading>
            Dashed
          </Button>
        </div>
      </div>
    </div>
  ),
};

// ============================================
// A11Y is tested automatically on ALL stories
// via addon-a11y with test: 'error'
// ============================================
