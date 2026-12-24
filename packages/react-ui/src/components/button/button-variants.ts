import { cva, type VariantProps } from 'class-variance-authority';

export const buttonVariants = cva(
  'ui:relative ui:inline-flex ui:align-middle ui:box-border ui:cursor-pointer ui:items-center ui:bg-transparent ui:py-0 ui:no-underline ui:justify-center ui:rounded-base ui:border-default ui:border-transparent ui:whitespace-nowrap ui:transition-[color,background-color,border-color,scale] ui:active:scale-[0.96] ui:focus-visible:outline-2 ui:focus-visible:outline-focus-default ui:focus-visible:outline-offset-2 ui:disabled:pointer-events-none ui:disabled:cursor-default ui:disabled:opacity-100 ui:aria-disabled:pointer-events-none ui:aria-disabled:cursor-default ui:aria-disabled:opacity-100 ui:[&_svg]:pointer-events-none ui:[&_svg]:shrink-0 ui:[&_svg]:size-icon-glyph-default ui:icon-stroke',
  {
    variants: {
      variant: {
        default:
          'ui:bg-primary-background ui:text-primary-foreground ui:hover:bg-primary-background-hover ui:active:bg-primary-background-active ui:disabled:bg-primary-disabled ui:aria-disabled:bg-primary-disabled',
        error:
          'ui:text-error-subtle-foreground ui:hover:bg-error-subtle-hover ui:active:bg-error-subtle-active ui:disabled:text-disabled-foreground ui:aria-disabled:text-disabled-foreground',
        destructive:
          'ui:bg-error-background ui:text-error-foreground ui:hover:bg-error-background-hover ui:active:bg-error-background-active ui:disabled:bg-error-disabled ui:aria-disabled:bg-error-disabled',
        outline:
          'ui:border-default ui:border-border-default ui:bg-container ui:text-foreground ui:hover:bg-container-hover ui:active:bg-container-active ui:disabled:border-border-disabled ui:disabled:bg-secondary-disabled ui:disabled:text-disabled-foreground ui:aria-disabled:border-border-disabled ui:aria-disabled:bg-secondary-disabled ui:aria-disabled:text-disabled-foreground',
        dashed:
          'ui:border-default ui:border-dashed ui:border-border-default ui:bg-container ui:text-foreground ui:hover:bg-container-hover ui:active:bg-container-active ui:disabled:border-border-disabled ui:disabled:bg-disabled ui:disabled:text-disabled-foreground ui:aria-disabled:border-border-disabled ui:aria-disabled:bg-disabled ui:aria-disabled:text-disabled-foreground',
        secondary:
          'ui:bg-secondary-background ui:text-secondary-foreground ui:hover:bg-secondary-background-hover ui:active:bg-secondary-background-active ui:disabled:bg-secondary-disabled ui:disabled:text-disabled-foreground ui:aria-disabled:bg-secondary-disabled ui:aria-disabled:text-disabled-foreground',
        ghost:
          'ui:text-foreground ui:hover:bg-container-hover ui:active:bg-container-active ui:disabled:text-disabled-foreground ui:aria-disabled:text-disabled-foreground',
        link: 'ui:border-0 ui:text-primary-subtle-foreground ui:underline-offset-4 ui:hover:underline ui:active:scale-100 ui:disabled:text-disabled-foreground ui:aria-disabled:text-disabled-foreground',
      },
      size: {
        sm: 'ui:h-fit ui:min-h-8',
        default: 'ui:h-fit ui:min-h-10',
        lg: 'ui:h-fit ui:min-h-12',
      },
      iconOnly: {
        false: 'ui:gap-2 ui:typography-label-default',
        true: 'ui:px-0 ui:[&>[data-slot=button-icon]]:inline-flex',
      },
    },
    compoundVariants: [
      { iconOnly: false, size: 'sm', className: 'ui:px-2.5' },
      { iconOnly: false, size: 'default', className: 'ui:px-3' },
      { iconOnly: false, size: 'lg', className: 'ui:px-3.5' },
      { iconOnly: true, size: 'sm', className: 'ui:w-8' },
      { iconOnly: true, size: 'default', className: 'ui:w-10' },
      { iconOnly: true, size: 'lg', className: 'ui:w-12' },
      {
        variant: 'link',
        iconOnly: false,
        className: 'ui:h-auto ui:min-h-0 ui:p-0!',
      },
    ],
    defaultVariants: {
      variant: 'default',
      size: 'default',
      iconOnly: false,
    },
  }
);

export type ButtonVariants = VariantProps<typeof buttonVariants>;
