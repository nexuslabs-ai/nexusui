import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  cn,
  NEXUSUI_CLASS_GROUPS,
  NEXUSUI_THEME_SCALES,
  TYPOGRAPHY_CONFLICTS,
} from './utils';

/** The stylesheets that define every NexusUI token and custom utility. */
const SRC = path.resolve(process.cwd(), 'packages/react-ui/src');
const CSS = fs
  .readdirSync(SRC)
  .filter((file) => file.endsWith('.css'))
  .map((file) => fs.readFileSync(path.join(SRC, file), 'utf8'))
  .join('\n');

/**
 * Namespaces where an NexusUI `@theme` key reaches `cn()` through a built-in
 * tailwind-merge group. Each sentinel is a literal member of that group, so a
 * registered token collapses against it and an unregistered one does not.
 */
const THEME_NAMESPACES = [
  {
    cssKey: 'radius',
    utility: 'rounded',
    sentinel: 'ui:rounded-none',
    registered: NEXUSUI_THEME_SCALES.radius,
  },
  {
    cssKey: 'border-width',
    utility: 'border',
    sentinel: 'ui:border-2',
    registered: NEXUSUI_CLASS_GROUPS['border-w'].map((name) =>
      name.slice('border-'.length)
    ),
  },
];

/** CSS property a `typography-*` composite can declare, mapped to its owning class group. */
const TYPOGRAPHY_PROPERTY_GROUPS = {
  'font-family': 'font-family',
  'font-size': 'font-size',
  'font-weight': 'font-weight',
  'line-height': 'leading',
  'letter-spacing': 'tracking',
};

function themeTokens(cssKey: string) {
  return [...CSS.matchAll(new RegExp(`^\\s+--${cssKey}-([a-z0-9-]+):`, 'gm'))]
    .map(([, token]) => token)
    .filter((token): token is string => token !== undefined);
}

describe('cn', () => {
  it('lets a later height or size replace a control min-height', () => {
    expect(cn('ui:h-fit ui:min-h-10', 'ui:h-8')).toBe('ui:h-8');
    expect(cn('ui:h-fit ui:min-h-10', 'ui:size-8')).toBe('ui:size-8');
    expect(cn('ui:h-8', 'ui:min-h-0')).toBe('ui:h-8 ui:min-h-0');
  });

  it('keeps min-h-0 under a later height or size', () => {
    expect(cn('ui:min-h-0', 'ui:h-full')).toBe('ui:min-h-0 ui:h-full');
    expect(cn('ui:min-h-0', 'ui:size-8')).toBe('ui:min-h-0 ui:size-8');
    expect(cn('ui:h-fit ui:min-h-10', 'ui:min-h-0')).toBe(
      'ui:h-fit ui:min-h-0'
    );
    expect(cn('ui:min-h-0', 'ui:min-h-10')).toBe('ui:min-h-10');
    expect(cn('ui:min-h-[0px]', 'ui:h-8')).toBe('ui:min-h-[0px] ui:h-8');
    expect(cn('ui:h-fit ui:min-h-10', 'ui:min-h-[0px]')).toBe(
      'ui:h-fit ui:min-h-[0px]'
    );
  });

  it('merges the custom base radius in both orders', () => {
    expect(cn('ui:rounded-base', 'ui:rounded-md')).toBe('ui:rounded-md');
    expect(cn('ui:rounded-md', 'ui:rounded-base')).toBe('ui:rounded-base');
  });

  it.each([
    [
      'icon size',
      'ui:size-4 ui:size-icon-glyph-default',
      'ui:size-icon-glyph-default',
    ],
    ['border width', 'ui:border-2 ui:border-default', 'ui:border-default'],
  ])('uses last-wins merging for the %s group', (_group, input, expected) => {
    expect(cn(input)).toBe(expected);
  });

  it("keeps the icon stroke beside the element's own stroke utilities", () => {
    expect(cn('ui:icon-stroke', 'ui:stroke-2 ui:stroke-current')).toBe(
      'ui:icon-stroke ui:stroke-2 ui:stroke-current'
    );
    expect(cn('ui:icon-stroke', 'ui:icon-stroke')).toBe('ui:icon-stroke');
  });

  /* eslint-disable @nexusui-so/class-conventions -- the raw atomics are the
     subject under test: they are what the composite has to displace. */
  it.each([
    ['font-family', 'ui:font-mono'],
    ['font-size', 'ui:text-lg'],
    ['font-weight', 'ui:font-bold'],
    ['leading', 'ui:leading-none'],
    ['tracking', 'ui:tracking-wide'],
  ])('lets a typography composite displace the %s atomic', (_group, atomic) => {
    expect(cn(atomic, 'ui:typography-label-default')).toBe(
      'ui:typography-label-default'
    );
  });
  /* eslint-enable @nexusui-so/class-conventions -- end of the raw-atomics block */

  it('conflicts with exactly the groups the typography composites declare', () => {
    const declared = new Set(
      [...CSS.matchAll(/@utility typography-[a-z0-9-]+ \{([^}]*)\}/g)].flatMap(
        ([, block]) =>
          [...(block ?? '').matchAll(/^\s*([a-z-]+):/gm)].map(
            ([, property]) => property
          )
      )
    );

    expect([...declared].sort()).toEqual(
      Object.keys(TYPOGRAPHY_PROPERTY_GROUPS).sort()
    );
    expect([...TYPOGRAPHY_CONFLICTS].sort()).toEqual(
      [...new Set(Object.values(TYPOGRAPHY_PROPERTY_GROUPS))].sort()
    );
  });

  it('registers every custom utility', () => {
    const utilities = [...CSS.matchAll(/^@utility ([a-z0-9-]+) \{/gm)]
      .map(([, utility]) => utility)
      .filter((utility): utility is string => utility !== undefined);
    const registered = Object.values(NEXUSUI_CLASS_GROUPS).flat();

    expect(utilities.length).toBeGreaterThan(0);
    expect(
      utilities.filter((utility) => !registered.includes(utility))
    ).toEqual([]);
  });

  it.each(THEME_NAMESPACES)(
    'merges every $cssKey theme token as $utility',
    ({ cssKey, utility, sentinel }) => {
      for (const token of themeTokens(cssKey)) {
        expect(cn(`ui:${utility}-${token}`, sentinel)).toBe(sentinel);
      }
    }
  );

  it.each(THEME_NAMESPACES)(
    'finds every registered $utility $cssKey token in the stylesheet',
    ({ cssKey, registered }) => {
      expect(themeTokens(cssKey)).toEqual(
        expect.arrayContaining([...registered])
      );
    }
  );
});
