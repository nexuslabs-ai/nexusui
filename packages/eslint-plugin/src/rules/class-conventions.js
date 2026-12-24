// Enforces the ui: Tailwind class conventions on class strings (string
// literals and template literals).

const RAW_FONT_WEIGHTS = [
  'thin',
  'extralight',
  'light',
  'normal',
  'medium',
  'semibold',
  'bold',
  'extrabold',
  'black',
];

export const RAW_LINE_HEIGHTS = [
  'none',
  'tight',
  'snug',
  'normal',
  'relaxed',
  'loose',
];

const RAW_LETTER_SPACINGS = [
  'tighter',
  'tight',
  'normal',
  'wide',
  'wider',
  'widest',
];

// A size from spacing follows density: a numeric spacing step (`size-4`), or an
// arbitrary value that reads a spacing variable
// (`size-[var(--ui-spacing-8)]`, `size-(--ui-spacing-8)`). Glyph tokens
// (`size-icon-glyph-sm`) and other arbitrary values (`size-[24px]`) do not.
// A leading `!` is Tailwind's important modifier.
const SPACING_SIZE = /^!?(?:size|h|w)-(?:\d|[[(].*--ui-spacing-)/;

// Any size utility: a spacing step, a glyph token or an arbitrary value.
const ANY_SIZE = /^!?(?:size|h|w)-/;

// A fixed size that leaves `--ui-icon-size` unset, such as `size-[24px]`. A size
// from spacing reports `densityIconSize` instead.
const PLAIN_SIZE = /^!?(?:size|h|w)-(?!icon-glyph-|\d|[[(].*--ui-spacing-)/;

// An `Icon*` or `*Icon` JSX element, such as `IconX` or `CheckIcon`.
const ICON_ELEMENT_NAME = /^Icon(?![a-z])|Icon$/;

/** The `ui:` classes in a class string. */
function prefixedClasses(raw) {
  return raw.split(/\s+/).filter((token) => token.startsWith('ui:'));
}

/** Splits a class at the `:` separators outside `[…]` and `(…)`. */
function splitVariants(className) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < className.length; i++) {
    const char = className[i];
    if (char === '[' || char === '(') depth++;
    else if (char === ']' || char === ')') depth--;
    else if (char === ':' && depth === 0) {
      parts.push(className.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(className.slice(start));
  return parts;
}

/** A selector without its `[…]` and `(…)` groups. */
function withoutGroups(selector) {
  let depth = 0;
  let kept = '';
  for (const char of selector) {
    if (char === '[' || char === '(') depth++;
    else if (char === ']' || char === ')') depth--;
    else if (depth === 0) kept += char;
  }
  return kept;
}

// An arbitrary variant whose subject is the `svg`, such as `[&_svg]` or
// `[&>svg:not(…)]`. In `has-[>svg]` and `[&:has(svg)]` the subject is the box
// around the icon.
function selectsSvg(variant) {
  if (!variant.startsWith('[') || !variant.endsWith(']')) return false;
  const compounds = withoutGroups(variant.slice(1, -1)).split(/[_>+~]/);
  return /^svg(?![\w-])/.test(compounds.at(-1));
}

/** Whether a `ui:` class sizes an `svg` with a utility that `size` matches. */
function sizesSvg(token, size) {
  const variants = splitVariants(token.slice('ui:'.length));
  const utility = variants.pop();
  return size.test(utility) && variants.some(selectsSvg);
}

function sizesSvgFromSpacing(raw) {
  return prefixedClasses(raw).some((token) => sizesSvg(token, SPACING_SIZE));
}

function sizesFromSpacing(raw) {
  return prefixedClasses(raw).some((token) =>
    SPACING_SIZE.test(splitVariants(token).at(-1))
  );
}

function isIconElement(name) {
  return name.type === 'JSXIdentifier' && ICON_ELEMENT_NAME.test(name.name);
}

const NAMED_VARIANT = String.raw`@?[\w-]+(?:\[[^\s]+?\])?(?:\/[\w-]+)?:`;
const ARBITRARY_VARIANT = String.raw`\[[^\s]+?\]:`;
const CHILD_VARIANT = String.raw`\*{1,2}:`;
const MODIFIER_CHAIN = String.raw`(?:${NAMED_VARIANT}|${ARBITRARY_VARIANT}|${CHILD_VARIANT})*`;

const CHECKS = [
  {
    messageId: 'prefixOrder',
    re: /[a-z][a-z0-9_-]*:ui:|\]:ui:/,
  },
  {
    messageId: 'bannedAccent',
    re: new RegExp(`ui:${MODIFIER_CHAIN}(?:bg|text)-accent\\b`),
  },
  {
    messageId: 'incompletePath',
    re: new RegExp(
      `ui:${MODIFIER_CHAIN}(?:bg|text|border)-(?:primary|secondary|error|success|warning|information|destructive)(?![\\w-])`
    ),
  },
  {
    messageId: 'rawPrimitive',
    re: new RegExp(
      `ui:${MODIFIER_CHAIN}(?:bg|text|border)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\\d{2,3}`
    ),
  },
  {
    messageId: 'rawFontSize',
    re: new RegExp(`ui:${MODIFIER_CHAIN}text-(?:xs|sm|base|lg|xl|[2-9]xl)\\b`),
  },
  {
    messageId: 'rawFontWeight',
    re: new RegExp(
      `ui:${MODIFIER_CHAIN}font-(?:${RAW_FONT_WEIGHTS.join('|')})\\b`
    ),
  },
  {
    messageId: 'rawLineHeight',
    re: new RegExp(
      `ui:${MODIFIER_CHAIN}leading-(?:${RAW_LINE_HEIGHTS.join('|')}|\\d+|\\[)`
    ),
  },
  {
    messageId: 'densityIconSize',
    test: sizesSvgFromSpacing,
  },
  {
    messageId: 'rawLetterSpacing',
    re: new RegExp(
      `ui:${MODIFIER_CHAIN}tracking-(?:${RAW_LETTER_SPACINGS.join('|')}|\\[)`
    ),
  },
];

// Only a width or a colour paints a ring. `outline-none` / `outline-hidden`
// suppress one, `outline-0` is a zero width, `outline-offset-*` shifts a ring
// it does not paint, and the style keywords set `outline-style` alone.
const RING_PAINTING_OUTLINE =
  /focus-visible:outline-(?!none\b|hidden\b|0\b|offset-|solid\b|dashed\b|dotted\b|double\b)/;

// `ui:transition-colors` expands to a property list that includes
// `outline-color`, so a surface that also paints a focus ring fades the ring in
// over the duration instead of landing it with the keypress.
function fadesItsFocusRing(scope) {
  return (
    /\bui:transition-colors\b/.test(scope) && RING_PAINTING_OUTLINE.test(scope)
  );
}

// A class list that sizes its `svg` children draws the icon, so it sets the
// icon's line with `ui:icon-stroke` too.
function leavesIconUnstroked(scope) {
  const classes = prefixedClasses(scope);
  if (classes.includes('ui:icon-stroke')) return false;
  return classes.some((token) => sizesSvg(token, ANY_SIZE));
}

// `size-icon-glyph-*` sets `--ui-icon-size`, the size the line is drawn for. Any
// other size must set the variable itself, under the same variants.
function sizesIconWithoutLine(scope) {
  const classes = prefixedClasses(scope);
  return classes.some((token) => {
    if (!sizesSvg(token, PLAIN_SIZE)) return false;
    const variants = splitVariants(token).slice(0, -1).join(':');
    return !classes.some((other) =>
      other.startsWith(`${variants}:[--ui-icon-size:`)
    );
  });
}

// Avatar's initials and Chart's tooltip values. The class string alone
// matches, so the components pass wherever an app copies them.
const RAW_TYPOGRAPHY_EXCEPTIONS = [
  {
    className:
      'ui:flex ui:size-full ui:items-center ui:justify-center ui:rounded-[inherit] ui:bg-muted ui:text-foreground ui:font-medium ui:leading-none',
    messageIds: new Set(['rawFontWeight', 'rawLineHeight']),
  },
  {
    className: 'ui:text-foreground ui:font-mono ui:font-medium ui:tabular-nums',
    messageIds: new Set(['rawFontWeight']),
  },
];

function normalizeClassName(raw) {
  return raw.trim().replace(/\s+/g, ' ');
}

function isRawTypographyException(check, raw) {
  const normalized = normalizeClassName(raw);
  return RAW_TYPOGRAPHY_EXCEPTIONS.some(
    (exception) =>
      exception.className === normalized &&
      exception.messageIds.has(check.messageId)
  );
}

function matchedMessageIds(raw) {
  const matched = new Set();
  for (const check of CHECKS) {
    if (isRawTypographyException(check, raw)) {
      continue;
    }
    const matches = check.test ? check.test(raw) : check.re.test(raw);
    if (matches) {
      matched.add(check.messageId);
    }
  }
  return matched;
}

// A class composer joins every string it is handed — base, array element,
// `variants` value — so the whole call is one scope. The name has to be
// written plainly; an aliased or member-expression composer is invisible.
const CLASS_COMPOSING_CALLEES = new Set(['cva', 'cn', 'clsx', 'cx']);

// `[…].join(' ')` collapses the array literal into one class attribute.
function isJoinedArrayLiteral(node) {
  const { callee } = node;
  return (
    callee.type === 'MemberExpression' &&
    !callee.computed &&
    callee.object.type === 'ArrayExpression' &&
    callee.property.type === 'Identifier' &&
    callee.property.name === 'join'
  );
}

function isClassComposingCall(node) {
  if (node.type !== 'CallExpression') {
    return false;
  }
  if (node.callee.type === 'Identifier') {
    return CLASS_COMPOSING_CALLEES.has(node.callee.name);
  }
  return isJoinedArrayLiteral(node);
}

// A string handed to some other function reaches the class attribute only
// through that call's return value, so it leaves the scope.
function breaksClassScope(node) {
  return node.type === 'CallExpression' && !isClassComposingCall(node);
}

function isInsideClassCall(node) {
  for (let current = node.parent; current; current = current.parent) {
    if (isClassComposingCall(current)) {
      return true;
    }
    if (breaksClassScope(current)) {
      return false;
    }
  }
  return false;
}

// Every class string a node can contribute: its own value, a template
// literal's quasis, and the same for anything nested inside it that still
// reaches the same class attribute.
function collectClassStrings(node, visitorKeys, collected) {
  if (node.type === 'Literal') {
    if (typeof node.value === 'string') {
      collected.push(node.value);
    }
    return;
  }
  if (node.type === 'TemplateLiteral') {
    for (const quasi of node.quasis) {
      collected.push(quasi.value.cooked ?? quasi.value.raw);
    }
  }
  for (const key of visitorKeys[node.type] ?? []) {
    const child = node[key];
    for (const value of Array.isArray(child) ? child : [child]) {
      if (value?.type && !breaksClassScope(value)) {
        collectClassStrings(value, visitorKeys, collected);
      }
    }
  }
}

const MESSAGES = {
  prefixOrder:
    'Wrong ui: prefix order — `ui:` must come BEFORE all modifiers (e.g. `ui:hover:bg-*`, not `hover:ui:bg-*`).',
  bannedAccent:
    'Banned `accent` token — NexusUI has no `accent`; use `background-hover` / `container-hover` / `popover-hover`.',
  incompletePath:
    'Incomplete semantic token path — add a `-background`, `-foreground`, or `-subtle` suffix (e.g. `ui:bg-primary-background`).',
  rawPrimitive:
    'Raw Tailwind primitive color — use a semantic token instead (e.g. `ui:bg-primary-background`, not `ui:bg-blue-500`).',
  rawFontSize:
    'Raw Tailwind font-size utility — use a typography composite instead (e.g. `ui:typography-body-default`, not `ui:text-sm`).',
  rawFontWeight:
    'Raw Tailwind font-weight utility — use a typography composite instead (e.g. `ui:typography-label-default`, not `ui:font-medium`).',
  rawLineHeight:
    'Raw Tailwind line-height utility — let a typography composite own line-height instead of `ui:leading-*`.',
  rawLetterSpacing:
    'Raw Tailwind letter-spacing utility — use a typography composite such as `ui:typography-label-caps` instead of `ui:tracking-*`.',
  densityIconSize:
    'Icon size from spacing — a numeric `size-*`, `h-*` or `w-*`, or one that reads a `--ui-spacing-*` variable, on an `svg` selector (`[&_svg]:size-4`) or on an `Icon*` / `*Icon` element follows density. Use `size-icon-glyph-xs`, `-sm`, `-default`, `-lg` or `-xl` (12, 14, 16, 24 or 32px at the Default UI scale).',
  ringFadingTransition:
    'Ring-fading transition — `ui:transition-colors` includes `outline-color`, so this focus ring fades in instead of landing with the keypress. Use `ui:transition-control` (or `ui:transition-field` on a field surface).',
  unstrokedIcon:
    'Unstroked icon — this class list sizes its `svg` children (`[&_svg]:size-icon-glyph-default`), so add `ui:icon-stroke` to draw stroked icons at the icon line width.',
  plainIconSize:
    'Plain icon size — size `svg` children with a `size-icon-glyph-*` class, so the line matches the icon. `size-*`, `h-*` and `w-*` leave `--ui-icon-size` unset, so set it on the same selector for a size off the scale.',
};

export default {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Enforce ui: Tailwind class conventions — correct prefix order, no banned `accent` token, complete semantic token paths, no raw primitive colors, no raw named font-size utilities, no icon sized from spacing, no ring-fading `transition-colors` on a focus-ring surface, and no sized `svg` children without `ui:icon-stroke`.',
    },
    schema: [
      {
        type: 'object',
        properties: {
          skip: {
            type: 'array',
            items: { enum: Object.keys(MESSAGES) },
            uniqueItems: true,
          },
        },
        additionalProperties: false,
      },
    ],
    messages: MESSAGES,
  },
  create(context) {
    const skipped = new Set(context.options[0]?.skip);
    const { visitorKeys } = context.sourceCode;

    function report(node, messageId) {
      if (!skipped.has(messageId)) {
        context.report({ node, messageId });
      }
    }

    function reportScope(node) {
      if (isInsideClassCall(node)) {
        return;
      }
      const collected = [];
      collectClassStrings(node, visitorKeys, collected);
      const scope = collected.join(' ');
      if (fadesItsFocusRing(scope)) {
        report(node, 'ringFadingTransition');
      }
      if (leavesIconUnstroked(scope)) {
        report(node, 'unstrokedIcon');
      }
      if (sizesIconWithoutLine(scope)) {
        report(node, 'plainIconSize');
      }
    }

    return {
      Literal(node) {
        if (typeof node.value !== 'string') {
          return;
        }
        for (const messageId of matchedMessageIds(node.value)) {
          report(node, messageId);
        }
        reportScope(node);
      },
      TemplateLiteral(node) {
        const matched = new Set();
        for (const quasi of node.quasis) {
          const raw = quasi.value.cooked ?? quasi.value.raw;
          for (const id of matchedMessageIds(raw)) {
            matched.add(id);
          }
        }
        for (const messageId of matched) {
          report(node, messageId);
        }
        reportScope(node);
      },
      CallExpression(node) {
        if (!isClassComposingCall(node)) {
          return;
        }
        reportScope(node);
      },
      JSXOpeningElement(node) {
        if (!isIconElement(node.name)) {
          return;
        }
        const className = node.attributes.find(
          (attribute) =>
            attribute.type === 'JSXAttribute' &&
            attribute.name.name === 'className'
        );
        if (!className?.value) {
          return;
        }
        const collected = [];
        collectClassStrings(className.value, visitorKeys, collected);
        if (collected.some(sizesFromSpacing)) {
          report(className, 'densityIconSize');
        }
      },
    };
  },
};
