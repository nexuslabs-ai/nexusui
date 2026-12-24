import { RuleTester } from 'eslint';
import { describe, it } from 'vitest';

import plugin from '../src/index.js';

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

const rule = plugin.rules['class-conventions'];

ruleTester.run('class-conventions', rule, {
  valid: [
    // Icon sizes from glyph tokens or arbitrary values, and box sizes, stay legal.
    "const c = 'ui:[&_svg]:size-icon-glyph-default ui:icon-stroke';",
    "const c = 'ui:[&>svg]:size-icon-glyph-sm ui:text-muted-foreground ui:icon-stroke';",
    "const c = 'ui:size-8 ui:rounded-sm';",
    "const c = 'ui:h-(--ui-spacing-8) ui:[&_svg]:size-icon-glyph-sm ui:icon-stroke';",
    // A `:has()` selector sizes the box around the icon, not the icon.
    "const c = 'ui:has-[>svg]:size-8';",
    "const c = 'ui:[&:has(>svg)]:size-9';",
    "const x = <IconX className='ui:size-icon-glyph-xs ui:shrink-0' />;",
    "const x = <CheckIcon className={cn('ui:size-[24px]', className)} />;",
    // Only an `Icon*` or `*Icon` element is an icon.
    "const x = <Badge className='ui:size-4' />;",
    "const x = <Iconography className='ui:size-8' />;",
    // A check in `skip` reports nothing.
    {
      code: "const x = <IconX className='ui:size-4' />;",
      options: [{ skip: ['densityIconSize'] }],
    },
    {
      code: "const c = 'ui:[&_svg]:size-4';",
      options: [{ skip: ['densityIconSize', 'unstrokedIcon'] }],
    },
    {
      code: "const c = 'ui:font-semibold ui:tracking-wider';",
      options: [{ skip: ['rawFontWeight', 'rawLetterSpacing'] }],
    },
    {
      code: "const c = 'ui:transition-colors ui:focus-visible:outline-2';",
      options: [{ skip: ['ringFadingTransition'] }],
    },
    // Correct prefix order + complete semantic paths.
    "const c = 'ui:hover:bg-primary-background';",
    "const c = 'ui:bg-primary-background ui:text-foreground';",
    "const c = 'ui:focus-visible:outline-focus-default';",
    // Template literal with an interpolation — quasis are still scanned.
    'const c = `ui:p-4 ${cond} ui:gap-2`;',
    // Classes without the prefix are ignored.
    "const c = 'flex items-center gap-2';",
    // Text alignment, wrapping, arbitrary values, and colours are not font-size
    // utilities and must stay legal.
    "const c = 'ui:text-center';",
    "const c = 'ui:text-wrap';",
    "const c = 'ui:text-balance';",
    "const c = 'ui:text-ellipsis';",
    "const c = 'ui:text-[clamp(1rem,2vw,3rem)]';",
    "const c = 'ui:text-muted-foreground';",
    "const c = 'ui:text-foreground';",
    // Font families are still legal; the raw typography guard targets weight,
    // line-height, and tracking utilities that bypass the composite scale.
    "const c = 'ui:font-mono ui:tabular-nums';",
    // Avatar initials inherit diameter-driven text size from the root variant;
    // this stays a narrow exception until there is an Avatar-specific typography
    // token that preserves that relationship. The exceptions match the class
    // string in any file, such as a copy in an app.
    {
      code: "const c = 'ui:flex ui:size-full ui:items-center ui:justify-center ui:rounded-[inherit] ui:bg-muted ui:text-foreground ui:font-medium ui:leading-none';",
      filename: '/app/components/nexusui/avatar/avatar.tsx',
    },
    {
      code: "const c = 'ui:text-foreground ui:font-mono ui:font-medium ui:tabular-nums';",
      filename: '/app/components/nexusui/chart/chart.tsx',
    },
    // `transition-colors` is legal on a surface that paints no ring — menu rows
    // take the popover tint instead.
    "const c = 'ui:transition-colors ui:focus:bg-popover-hover';",
    // A ring surface on one of the two ring-safe utilities is the fixed shape.
    "const c = 'ui:transition-control ui:focus-visible:outline-2 ui:focus-visible:outline-focus-default';",
    "const c = cva(['ui:transition-field', 'ui:focus-visible:outline-default']);",
    // The pair must actually share a scope — two unrelated class strings do not.
    "const a = 'ui:transition-colors'; const b = 'ui:focus-visible:outline-2';",
    // An unjoined array is a list of per-item class strings, not one attribute.
    "const c = ['ui:transition-colors', 'ui:focus-visible:outline-2'];",
    // A chained call in between breaks the scope, like an aliased composer.
    "const c = ['ui:transition-colors', 'ui:focus-visible:outline-2'].filter(Boolean).join(' ');",
    // A private `#join` is not `Array.prototype.join`.
    "class A { #join() {} m() { return ['ui:transition-colors', 'ui:focus-visible:outline-2'].#join(' '); } }",
    // Only a width or a colour paints a ring, so there is nothing for
    // `transition-colors` to fade — InputGroup's inner control ships exactly
    // the first of these suppressions.
    "const c = cn('ui:transition-colors ui:bg-transparent', 'ui:focus-visible:outline-none');",
    "const c = 'ui:transition-colors ui:focus-visible:outline-hidden';",
    "const c = 'ui:transition-colors ui:focus-visible:outline-offset-2';",
    "const c = 'ui:transition-colors ui:focus-visible:outline-0';",
    "const c = 'ui:transition-colors ui:focus-visible:outline-solid';",
    "const c = 'ui:transition-colors ui:focus-visible:outline-dashed';",
    "const c = 'ui:transition-colors ui:focus-visible:outline-dotted';",
    "const c = 'ui:transition-colors ui:focus-visible:outline-double';",
    // A string handed to another function, including from a callback body,
    // reaches the attribute only through that call's return value.
    "const c = cn('ui:transition-colors', useRing({ ring: 'ui:focus-visible:outline-2' }));",
    "const c = cn('ui:transition-colors', items.map(() => 'ui:focus-visible:outline-2'));",
    // A class list that sizes its `svg` children strokes them too, in the
    // same string or anywhere in the same `cva()` call.
    "const c = 'ui:icon-stroke ui:[&>svg]:size-icon-glyph-xs';",
    "const c = cva('ui:flex ui:icon-stroke', { variants: { size: { sm: 'ui:[&>svg]:size-icon-glyph-sm' } } });",
    "const c = cva('ui:flex', { variants: { variant: { default: '', icon: 'ui:[&_svg]:size-icon-glyph-lg ui:icon-stroke' } } });",
    // A size off the scale is fine when the same selector sets the line's size.
    "const c = 'ui:[&_svg]:size-[48px] ui:[&_svg]:[--ui-icon-size:48px] ui:icon-stroke';",
    // Sizing the box around an icon, or styling the icon without sizing it,
    // needs no stroke.
    "const c = 'ui:has-[>svg]:size-8 ui:[&:has(svg)]:h-9';",
    "const c = 'ui:[&_svg]:pointer-events-none ui:[&>svg]:text-muted-foreground';",
    "const c = 'ui:size-4 ui:[&_img]:size-full';",
  ],
  invalid: [
    {
      code: "const c = 'ui:[&_svg]:pointer-events-none ui:[&_svg]:size-4 ui:icon-stroke';",
      errors: [{ messageId: 'densityIconSize' }],
    },
    {
      code: "const c = 'ui:[&>svg]:size-3.5 ui:text-muted-foreground ui:icon-stroke';",
      errors: [{ messageId: 'densityIconSize' }],
    },
    {
      code: "const c = `ui:[&_svg:not([class*='size-'])]:size-4 ui:icon-stroke`;",
      errors: [{ messageId: 'densityIconSize' }],
    },
    {
      code: "const c = 'ui:[&>svg]:h-3 ui:[&>svg]:w-3 ui:icon-stroke';",
      errors: [{ messageId: 'densityIconSize' }],
    },
    {
      code: "const c = 'ui:*:[svg]:size-4 ui:icon-stroke';",
      errors: [{ messageId: 'densityIconSize' }],
    },
    {
      code: "const c = 'ui:group-data-[orientation=vertical]/attachment:[&_svg]:size-8 ui:icon-stroke';",
      errors: [{ messageId: 'densityIconSize' }],
    },
    {
      code: "const x = <IconX className='ui:size-3 ui:text-muted-foreground' />;",
      errors: [{ messageId: 'densityIconSize' }],
    },
    {
      code: "const x = <CheckIcon className={cn('ui:h-4 ui:w-4', className)} />;",
      errors: [{ messageId: 'densityIconSize' }],
    },
    {
      code: "const c = 'ui:[&_svg]:!size-4 ui:icon-stroke';",
      errors: [{ messageId: 'densityIconSize' }],
    },
    // A value that reads a spacing variable follows density too.
    {
      code: "const c = 'ui:[&_svg]:size-[var(--ui-spacing-8)] ui:icon-stroke';",
      errors: [{ messageId: 'densityIconSize' }],
    },
    {
      code: "const c = 'ui:[&_svg]:size-[length:var(--ui-spacing-8)] ui:icon-stroke';",
      errors: [{ messageId: 'densityIconSize' }],
    },
    {
      code: "const c = 'ui:[&>svg]:size-(--ui-spacing-8) ui:icon-stroke';",
      errors: [{ messageId: 'densityIconSize' }],
    },
    {
      code: "const x = <IconX className='ui:size-[var(--ui-spacing-8)]' />;",
      errors: [{ messageId: 'densityIconSize' }],
    },
    {
      code: "const x = <IconX className='ui:size-(--ui-spacing-2_5)' />;",
      errors: [{ messageId: 'densityIconSize' }],
    },
    {
      code: "const c = 'hover:ui:bg-primary-background';",
      errors: [{ messageId: 'prefixOrder' }],
    },
    {
      code: "const c = 'ui:bg-accent';",
      errors: [{ messageId: 'bannedAccent' }],
    },
    {
      code: "const c = 'ui:hover:text-accent';",
      errors: [{ messageId: 'bannedAccent' }],
    },
    {
      code: "const c = 'ui:bg-primary';",
      errors: [{ messageId: 'incompletePath' }],
    },
    {
      code: "const c = 'ui:text-error';",
      errors: [{ messageId: 'incompletePath' }],
    },
    {
      code: "const c = 'ui:bg-blue-500';",
      errors: [{ messageId: 'rawPrimitive' }],
    },
    {
      code: "const c = 'ui:hover:bg-slate-100';",
      errors: [{ messageId: 'rawPrimitive' }],
    },
    {
      code: "const c = 'ui:text-sm ui:text-muted-foreground';",
      errors: [{ messageId: 'rawFontSize' }],
    },
    {
      code: "const c = 'ui:group-hover:text-2xl';",
      errors: [{ messageId: 'rawFontSize' }],
    },
    {
      code: "const c = 'ui:text-sm ui:bg-primary';",
      errors: [{ messageId: 'incompletePath' }, { messageId: 'rawFontSize' }],
    },
    {
      code: "const c = 'ui:font-medium';",
      errors: [{ messageId: 'rawFontWeight' }],
    },
    {
      code: "const c = 'ui:data-[today=true]:font-semibold';",
      errors: [{ messageId: 'rawFontWeight' }],
    },
    {
      code: "const c = 'ui:**:font-medium';",
      errors: [{ messageId: 'rawFontWeight' }],
    },
    {
      code: "const c = 'ui:**:[[cmdk-group-heading]]:font-semibold';",
      errors: [{ messageId: 'rawFontWeight' }],
    },
    {
      code: "const c = 'ui:[&[data-state=open]]:font-bold';",
      errors: [{ messageId: 'rawFontWeight' }],
    },
    {
      code: "const c = 'ui:has-[[role=checkbox]]:font-medium';",
      errors: [{ messageId: 'rawFontWeight' }],
    },
    {
      code: "const c = 'ui:group-has-[[role=checkbox]]:font-semibold';",
      errors: [{ messageId: 'rawFontWeight' }],
    },
    {
      code: "const c = 'ui:@md/field-group:font-medium';",
      errors: [{ messageId: 'rawFontWeight' }],
    },
    {
      code: "const c = 'ui:leading-none';",
      errors: [{ messageId: 'rawLineHeight' }],
    },
    {
      code: "const c = 'ui:group-hover:leading-[1.1]';",
      errors: [{ messageId: 'rawLineHeight' }],
    },
    {
      code: "const c = 'ui:not-has-[>[data-align^=block]]:leading-tight';",
      errors: [{ messageId: 'rawLineHeight' }],
    },
    {
      code: "const c = 'ui:tracking-wide';",
      errors: [{ messageId: 'rawLetterSpacing' }],
    },
    {
      code: 'const c = `ui:tracking-[0.14em] ${x}`;',
      errors: [{ messageId: 'rawLetterSpacing' }],
    },
    {
      code: "const c = 'ui:has-[[data-slot=input-group-control]:focus-visible]:tracking-wide';",
      errors: [{ messageId: 'rawLetterSpacing' }],
    },
    {
      code: "const c = 'ui:flex ui:size-full ui:items-center ui:justify-center ui:rounded-[inherit] ui:bg-muted ui:text-foreground ui:font-medium ui:leading-none ui:tracking-wide';",
      errors: [
        { messageId: 'rawFontWeight' },
        { messageId: 'rawLineHeight' },
        { messageId: 'rawLetterSpacing' },
      ],
    },
    {
      code: "const c = 'ui:text-foreground ui:font-mono ui:font-medium ui:tabular-nums ui:tracking-wide';",
      errors: [
        { messageId: 'rawFontWeight' },
        { messageId: 'rawLetterSpacing' },
      ],
    },
    {
      code: "const c = 'ui:text-sm ui:font-medium ui:leading-tight';",
      errors: [
        { messageId: 'rawFontSize' },
        { messageId: 'rawFontWeight' },
        { messageId: 'rawLineHeight' },
      ],
    },
    // Modifiers beyond hover/active/focus must not evade the checks.
    {
      code: "const c = 'ui:disabled:bg-primary';",
      errors: [{ messageId: 'incompletePath' }],
    },
    {
      code: "const c = 'ui:group-hover:bg-accent';",
      errors: [{ messageId: 'bannedAccent' }],
    },
    {
      code: "const c = 'ui:aria-invalid:bg-blue-500';",
      errors: [{ messageId: 'rawPrimitive' }],
    },
    {
      code: 'const c = `ui:bg-blue-500 ${x}`;',
      errors: [{ messageId: 'rawPrimitive' }],
    },
    // `transition-colors` carries `outline-color`, so it fades the ring in.
    {
      code: "const c = 'ui:transition-colors ui:focus-visible:outline-2 ui:focus-visible:outline-focus-default';",
      errors: [{ messageId: 'ringFadingTransition' }],
    },
    // `[…].join(' ')` is one attribute — the shape `overlay-layout.ts` uses.
    {
      code: "const c = ['ui:transition-colors', 'ui:focus-visible:outline-2'].join(' ');",
      errors: [{ messageId: 'ringFadingTransition' }],
    },
    // A `cva([...])` array is one class string, so the pair is caught across
    // elements — which is the shape every field surface is written in.
    {
      code: "const c = cva(['ui:rounded-md ui:transition-colors', 'ui:focus-visible:outline-default ui:focus-visible:border-focus-default']);",
      errors: [{ messageId: 'ringFadingTransition' }],
    },
    // A `cva()` base and a `variants` value land on the same element too.
    {
      code: "const c = cva('ui:transition-colors', { variants: { variant: { solid: 'ui:focus-visible:outline-2' } } });",
      errors: [{ messageId: 'ringFadingTransition' }],
    },
    // So do two `cn()` arguments.
    {
      code: "const c = cn('ui:transition-colors', 'ui:focus-visible:outline-2');",
      errors: [{ messageId: 'ringFadingTransition' }],
    },
    {
      code: 'const c = `ui:transition-colors ${x} ui:focus-visible:outline-2`;',
      errors: [{ messageId: 'ringFadingTransition' }],
    },
    // The barrier cuts both ways: a string behind a non-class call leaves the
    // enclosing `cn()` scope, so it becomes a scope of its own rather than
    // falling through the gap between the two.
    {
      code: "const c = cn('ui:rounded-md', useRing('ui:transition-colors ui:focus-visible:outline-2'));",
      errors: [{ messageId: 'ringFadingTransition' }],
    },
    // `clsx` and `cx` compose a class attribute the same way, including from
    // object keys.
    {
      code: "const c = clsx('ui:transition-colors', 'ui:focus-visible:outline-2');",
      errors: [{ messageId: 'ringFadingTransition' }],
    },
    {
      code: "const c = cx({ 'ui:transition-colors': true, 'ui:focus-visible:outline-2': on });",
      errors: [{ messageId: 'ringFadingTransition' }],
    },
    // Only `skip` turns a check off. A file's path doesn't, so an app's own
    // stories and docs folder are checked.
    {
      code: "const c = 'ui:font-medium ui:[&_svg]:size-icon-glyph-default';",
      filename: '/app/components/button.stories.tsx',
      errors: [{ messageId: 'rawFontWeight' }, { messageId: 'unstrokedIcon' }],
    },
    {
      code: "const c = 'ui:transition-colors ui:focus-visible:outline-2 ui:font-medium';",
      filename: '/app/apps/docs/app/_pages/foundations/focus.tsx',
      errors: [
        { messageId: 'rawFontWeight' },
        { messageId: 'ringFadingTransition' },
      ],
    },
    {
      code: "const c = 'ui:font-medium ui:leading-none';",
      options: [{ skip: ['rawFontWeight'] }],
      errors: [{ messageId: 'rawLineHeight' }],
    },
    // A class list that sizes its `svg` children must stroke them.
    {
      code: "const c = 'ui:[&_svg]:pointer-events-none ui:[&_svg]:size-icon-glyph-default';",
      errors: [{ messageId: 'unstrokedIcon' }],
    },
    {
      code: "const c = 'ui:[&>svg]:h-[12px] ui:[&>svg]:w-[12px]';",
      errors: [{ messageId: 'unstrokedIcon' }, { messageId: 'plainIconSize' }],
    },
    {
      code: "const c = `ui:[&_svg:not([class*='size-'])]:size-icon-glyph-default`;",
      errors: [{ messageId: 'unstrokedIcon' }],
    },
    {
      code: "const c = 'ui:[&_svg]:!size-icon-glyph-default';",
      errors: [{ messageId: 'unstrokedIcon' }],
    },
    {
      code: "const c = 'ui:group-data-[orientation=vertical]/attachment:[&_svg]:size-icon-glyph-xl';",
      errors: [{ messageId: 'unstrokedIcon' }],
    },
    // The whole `cva()` call is one class list, reported once.
    {
      code: "const c = cva('ui:flex', { variants: { variant: { default: '', icon: 'ui:[&_svg]:size-icon-glyph-lg' } } });",
      errors: [{ messageId: 'unstrokedIcon' }],
    },
    {
      code: "const x = <span className={cn('ui:[&>svg]:size-icon-glyph-default', className)} />;",
      languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
      errors: [{ messageId: 'unstrokedIcon' }],
    },
    // Only the plain class counts.
    {
      code: "const c = 'ui:[&_svg]:size-icon-glyph-default ui:hover:icon-stroke';",
      errors: [{ messageId: 'unstrokedIcon' }],
    },
    // `svg` children are sized with `size-icon-glyph-*`, so the line matches.
    {
      code: "const c = 'ui:[&_svg]:size-[48px] ui:[&>svg]:[--ui-icon-size:48px] ui:icon-stroke';",
      errors: [{ messageId: 'plainIconSize' }],
    },
    {
      code: "const c = 'ui:[&_svg]:size-[24px] ui:icon-stroke';",
      errors: [{ messageId: 'plainIconSize' }],
    },
    {
      code: "const c = 'ui:[&>svg]:h-[12px] ui:[&>svg]:w-[12px] ui:icon-stroke';",
      errors: [{ messageId: 'plainIconSize' }],
    },
    {
      code: "const c = `ui:[&_svg:not([class*='size-'])]:size-[16px] ui:icon-stroke`;",
      errors: [{ messageId: 'plainIconSize' }],
    },
    {
      code: "const c = cva('ui:flex ui:icon-stroke', { variants: { size: { sm: 'ui:[&>svg]:size-[14px]' } } });",
      errors: [{ messageId: 'plainIconSize' }],
    },
    // A size from spacing reports density, and not a plain size as well.
    {
      code: "const c = 'ui:[&_svg]:size-4';",
      errors: [
        { messageId: 'densityIconSize' },
        { messageId: 'unstrokedIcon' },
      ],
    },
    // A list that misses both gets both reports.
    {
      code: "const c = 'ui:[&_svg]:size-[24px]';",
      errors: [{ messageId: 'unstrokedIcon' }, { messageId: 'plainIconSize' }],
    },
  ],
});
