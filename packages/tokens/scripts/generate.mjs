// Writes each platform's token file from tokens.json.
// `--check` writes nothing and fails when a file is out of date.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repoDir = resolve(packageDir, '../..');
const tokens = JSON.parse(
  readFileSync(resolve(packageDir, 'tokens.json'), 'utf8')
);
const check = process.argv.includes('--check');

const HEADER =
  'Generated from packages/tokens/tokens.json by `pnpm --filter @nexusui-so/tokens generate`.';

/** The group's tokens, as [name, $value] pairs. */
const entries = (group) =>
  Object.entries(group)
    .filter(([name]) => !name.startsWith('$'))
    .map(([name, token]) => [name, token.$value]);

const dimension = ({ value, unit }) => `${value}${unit}`;

function oklch({ colorSpace, components, alpha = 1 }) {
  if (colorSpace !== 'oklch')
    throw new Error(`Only oklch colours are supported, not ${colorSpace}`);
  const body = components.join(' ');
  return alpha === 1 ? `oklch(${body})` : `oklch(${body} / ${alpha})`;
}

const fontStack = (families) =>
  families.map((f) => (f.includes(' ') ? `'${f}'` : f)).join(', ');

/** A dimension in points, the unit native platforms lay out in. */
function points({ value, unit }) {
  if (unit === 'px') return value;
  if (unit === 'rem') return value * 16;
  throw new Error(`Unknown dimension unit ${unit}`);
}

const camelCase = (name) =>
  name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());

// OKLCH to sRGB and Display P3, with the matrices from CSS Color 4.
const LMS_FROM_OKLAB = [
  [1, 0.3963377773761749, 0.2158037573099136],
  [1, -0.1055613458156586, -0.0638541728258133],
  [1, -0.0894841775298119, -1.2914855480194092],
];
const LINEAR_SRGB_FROM_LMS = [
  [4.0767416361, -3.3077115393, 0.2309699032],
  [-1.2684379733, 2.6097573493, -0.341319376],
  [-0.0041960761, -0.7034186179, 1.7076146941],
];
const XYZ_FROM_LINEAR_SRGB = [
  [0.41239079926595934, 0.357584339383878, 0.1804807884018343],
  [0.21263900587151027, 0.715168678767756, 0.07219231536073371],
  [0.01933081871559182, 0.11919477979462598, 0.9505321522496607],
];
const LINEAR_P3_FROM_XYZ = [
  [2.493496911941425, -0.9313836179191239, -0.40271078445071684],
  [-0.8294889695615747, 1.7626640603183463, 0.023624685841943577],
  [0.03584583024378447, -0.07617238926804182, 0.9568845240076872],
];
const multiply = (matrix, vector) =>
  matrix.map((row) => row.reduce((sum, m, i) => sum + m * vector[i], 0));
const gamma = (v) =>
  v > 0.0031308 ? 1.055 * v ** (1 / 2.4) - 0.055 : 12.92 * v;

/** The colour in linear sRGB. Channels outside 0 to 1 are outside sRGB. */
function linearSrgb({ colorSpace, components: [l, c, h] }) {
  if (colorSpace !== 'oklch')
    throw new Error(`Only oklch colours are supported, not ${colorSpace}`);
  const radians = (h * Math.PI) / 180;
  const lab = [l, c * Math.cos(radians), c * Math.sin(radians)];
  const lms = multiply(LMS_FROM_OKLAB, lab).map((v) => v ** 3);
  return multiply(LINEAR_SRGB_FROM_LMS, lms);
}

/** Gamma-encodes linear channels, clipped to 0 to 1. sRGB and Display P3 share the curve. */
const encode = (linear) =>
  linear.map((v) => Math.min(1, Math.max(0, gamma(v))));

const srgb = (color) => encode(linearSrgb(color));

const displayP3 = (color) =>
  encode(
    multiply(
      LINEAR_P3_FROM_XYZ,
      multiply(XYZ_FROM_LINEAR_SRGB, linearSrgb(color))
    )
  );

/** `#rrggbb`, or `#rrggbbaa` when the colour is translucent. */
function hex(color) {
  const { alpha = 1 } = color;
  const channels = alpha === 1 ? srgb(color) : [...srgb(color), alpha];
  const bytes = channels.map((v) =>
    Math.round(v * 255)
      .toString(16)
      .padStart(2, '0')
  );
  return `#${bytes.join('')}`;
}

/** The typography's font family on native platforms: the system font, or one bundled family. */
function nativeFontFamily([first]) {
  if (first === 'ui-sans-serif' || first === 'system-ui') return undefined;
  return first;
}

/** The values native platforms take from the icon and label tokens, in points. */
function nativeType() {
  const { icon } = tokens;
  const label = tokens.typography['label-default'].$value;
  const iconSize = points(icon.size.$value);
  const fontSize = points(label.fontSize);
  return {
    iconSize,
    strokeWidth:
      points(icon['stroke-base'].$value) +
      iconSize * icon['stroke-per-size'].$value,
    fontFamily: nativeFontFamily(label.fontFamily),
    fontSize,
    fontWeight: label.fontWeight,
    letterSpacing: points(label.letterSpacing),
    lineHeight: Math.round(fontSize * label.lineHeight * 1000) / 1000,
  };
}

function typescript() {
  const type = nativeType();
  const group = (name, values) =>
    `export const ${name} = {\n${values.map(([key, value]) => `  ${camelCase(key)}: ${value},`).join('\n')}\n} as const;`;
  return `// ${HEADER}

${group(
  'color',
  entries(tokens.color).map(([name, value]) => [name, `'${hex(value)}'`])
)}

${group(
  'radius',
  entries(tokens.radius).map(([name, value]) => [name, points(value)])
)}

${group(
  'borderWidth',
  entries(tokens['border-width']).map(([name, value]) => [name, points(value)])
)}

${group('icon', [
  ['size', type.iconSize],
  ['strokeWidth', type.strokeWidth],
])}

export const typography = {
  labelDefault: {
${type.fontFamily ? `    fontFamily: '${type.fontFamily}',\n` : ''}    fontSize: ${type.fontSize},
    fontWeight: '${type.fontWeight}',
    letterSpacing: ${type.letterSpacing},
    lineHeight: ${type.lineHeight},
  },
} as const;
`;
}

const SWIFT_WEIGHTS = {
  100: 'ultraLight',
  200: 'thin',
  300: 'light',
  400: 'regular',
  500: 'medium',
  600: 'semibold',
  700: 'bold',
  800: 'heavy',
  900: 'black',
};

const SWIFT_KEYWORDS = new Set(['default']);

const swiftName = (name) => {
  const camel = camelCase(name);
  return SWIFT_KEYWORDS.has(camel) ? `\`${camel}\`` : camel;
};

const decimal = (v) => String(Math.round(v * 10000) / 10000);

function swift() {
  const type = nativeType();
  const weight = SWIFT_WEIGHTS[type.fontWeight];
  const font = type.fontFamily
    ? `Font.custom("${type.fontFamily}", fixedSize: ${type.fontSize}).weight(.${weight})`
    : `Font.system(size: ${type.fontSize}, weight: .${weight})`;
  const constants = (name, values, valueType) =>
    `  public enum ${name} {\n${values.map(([key, value]) => `    public static let ${swiftName(key)}${valueType ? `: ${valueType}` : ''} = ${value}`).join('\n')}\n  }`;
  const colors = entries(tokens.color).map(([name, value]) => {
    const [red, green, blue] = displayP3(value).map(decimal);
    return [
      name,
      `SwiftUI.Color(.displayP3, red: ${red}, green: ${green}, blue: ${blue}, opacity: ${value.alpha ?? 1})`,
    ];
  });
  return `// ${HEADER}
import SwiftUI

public enum NxTokens {
${constants('Color', colors)}

${constants(
  'Radius',
  entries(tokens.radius).map(([name, value]) => [name, points(value)]),
  'CGFloat'
)}

${constants(
  'BorderWidth',
  entries(tokens['border-width']).map(([name, value]) => [name, points(value)]),
  'CGFloat'
)}

${constants(
  'Icon',
  [
    ['size', type.iconSize],
    ['stroke-width', type.strokeWidth],
  ],
  'CGFloat'
)}

  public enum Typography {
    public enum LabelDefault {
      public static let font = ${font}
      public static let tracking: CGFloat = ${type.letterSpacing}
      public static let lineHeight: CGFloat = ${type.lineHeight}
    }
  }
}
`;
}

const float = (v) => `${decimal(v)}f`;

function kotlin() {
  const type = nativeType();
  if (type.fontFamily)
    throw new Error(
      `Compose needs ${type.fontFamily} as a font resource. Add it to the Kotlin emitter.`
    );
  const constants = (name, values) =>
    `    object ${name} {\n${values.map(([key, value]) => `        val ${camelCase(key)} = ${value}`).join('\n')}\n    }`;
  const colors = entries(tokens.color).map(([name, value]) => {
    const [red, green, blue] = displayP3(value).map(float);
    return [
      name,
      `ComposeColor(${red}, ${green}, ${blue}, ${float(value.alpha ?? 1)}, ColorSpaces.DisplayP3)`,
    ];
  });
  return `// ${HEADER}
package so.nexusui.ui

import androidx.compose.ui.graphics.colorspace.ColorSpaces
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.graphics.Color as ComposeColor

object NxTokens {
${constants('Color', colors)}

${constants(
  'Radius',
  entries(tokens.radius).map(([name, value]) => [name, `${points(value)}.dp`])
)}

${constants(
  'BorderWidth',
  entries(tokens['border-width']).map(([name, value]) => [
    name,
    `${points(value)}.dp`,
  ])
)}

${constants('Icon', [
  ['size', `${type.iconSize}.dp`],
  ['stroke-width', `${type.strokeWidth}.dp`],
])}

    object Typography {
        val labelDefault =
            TextStyle(
                fontSize = ${type.fontSize}.sp,
                fontWeight = FontWeight(${type.fontWeight}),
                letterSpacing = ${type.letterSpacing}.sp,
                lineHeight = ${type.lineHeight}.sp,
            )
    }
}
`;
}

function css() {
  const { icon } = tokens;
  const size = dimension(icon.size.$value);
  const label = tokens.typography['label-default'].$value;
  const lineHeight =
    Math.round(label.fontSize.value * label.lineHeight * 1000) / 1000;
  const theme = [
    '  --color-*: initial;',
    ...entries(tokens.color).map(
      ([name, value]) => `  --color-${name}: ${oklch(value)};`
    ),
    ...entries(tokens.radius).map(
      ([name, value]) => `  --radius-${name}: ${dimension(value)};`
    ),
    ...entries(tokens['border-width']).map(
      ([name, value]) => `  --border-width-${name}: ${dimension(value)};`
    ),
  ];
  return `/* ${HEADER} */
@theme {
${theme.join('\n')}
}

@utility size-icon-glyph-default {
  width: ${size};
  height: ${size};
  --ui-icon-size: ${size};
}

@utility icon-stroke {
  &:is(svg),
  &:is(svg) *,
  & svg,
  & svg * {
    stroke-width: calc(${dimension(icon['stroke-base'].$value)} + var(--ui-icon-size, ${size}) * ${icon['stroke-per-size'].$value});
    vector-effect: non-scaling-stroke;
  }
}

@utility typography-label-default {
  font-family: ${fontStack(label.fontFamily)};
  font-size: ${dimension(label.fontSize)};
  font-weight: ${label.fontWeight};
  line-height: ${lineHeight}${label.fontSize.unit};
  letter-spacing: ${dimension(label.letterSpacing)};
}
`;
}

const OUTPUTS = [
  ['packages/react-ui/src/tokens.css', css],
  ['packages/angular-ui/src/tokens.css', css],
  ['packages/react-native-ui/src/tokens.ts', typescript],
  ['packages/swiftui/Sources/NexusUI/Tokens.swift', swift],
  [
    'packages/compose/nexus-ui/src/main/kotlin/so/nexusui/ui/Tokens.kt',
    kotlin,
  ],
];

let stale = 0;
for (const [path, render] of OUTPUTS) {
  const file = resolve(repoDir, path);
  const next = render();
  let current = null;
  try {
    current = readFileSync(file, 'utf8');
  } catch {
    // A missing file is stale.
  }
  if (current === next) continue;
  if (check) {
    stale++;
    console.error(`${relative(repoDir, file)} is out of date.`);
    continue;
  }
  writeFileSync(file, next);
  console.log(`Wrote ${relative(repoDir, file)}`);
}
if (stale) {
  console.error(
    'Run `pnpm --filter @nexusui-so/tokens generate` and commit the result.'
  );
  process.exit(1);
}
