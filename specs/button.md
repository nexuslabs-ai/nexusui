# Button

Button triggers an action. It shows a short label, and can add a decorative
icon, show only an icon, or show that its action is in progress.

## Headless

### Parts

```text
Root
├── Icon              only with `icon`
├── StartIcon         optional
├── Label
├── EndIcon           optional
└── LoadingIndicator  only while loading
```

| Part             | What it is                           |
| ---------------- | ------------------------------------ |
| Root             | What a user presses                  |
| Icon             | The only icon, from Root's `icon`    |
| StartIcon        | A decorative icon before Label       |
| Label            | What the button says                 |
| EndIcon          | A decorative icon after Label        |
| LoadingIndicator | Shows that the action is in progress |

### Root

#### State

None. `disabled` and `loading` come from the API, and Root never changes them.

#### API

| Name       | Type     | Default | Description                                         |
| ---------- | -------- | ------- | --------------------------------------------------- |
| `disabled` | Boolean  | `false` | Stops focus and presses                             |
| `loading`  | Boolean  | `false` | Shows the action is in progress. Implies `disabled` |
| `icon`     | Icon     | None    | Shows this icon alone, with Label as a hidden name  |
| `onPress`  | Callback | None    | Runs on Press                                       |

#### Intents

| Intent | What it does   |
| ------ | -------------- |
| Press  | Runs `onPress` |

#### Accessibility

| Role   | Named by | Described by | Reports        |
| ------ | -------- | ------------ | -------------- |
| Button | Label    | None         | Disabled, busy |

Rendered as another element, Root takes that element's role, such as Link.

#### Styling state

| State           | On when                                             |
| --------------- | --------------------------------------------------- |
| `disabled`      | `disabled` or `loading` is set                      |
| `loading`       | `loading` is set                                    |
| `hovered`       | A pointer is over Root                              |
| `pressed`       | Root is being pressed                               |
| `focus-visible` | Root has focus, and the platform shows focus for it |

#### Behaviour

1. Press runs `onPress` once, unless Root is disabled or loading.
2. While loading, Root is disabled and reports busy.
3. A disabled Root can't be focused or pressed, and reports disabled.
4. Where a driver can render Root as another element, such as a link, a
   disabled Root still reports disabled, ignores Press and leaves the focus
   order.

### Icon, StartIcon and EndIcon

#### State

None.

#### API

| Name    | Type | Default  | Description      |
| ------- | ---- | -------- | ---------------- |
| content | Icon | Required | The icon to show |

Root's `icon` is Icon's content.

#### Intents

None.

#### Accessibility

| Role   | Named by | Described by | Reports |
| ------ | -------- | ------------ | ------- |
| Hidden | None     | None         | None    |

#### Styling state

None.

#### Behaviour

None. Composition says when each shows.

### Label

#### State

None.

#### API

| Name    | Type                 | Default  | Description          |
| ------- | -------------------- | -------- | -------------------- |
| content | Text or rich content | Required | What the button says |

#### Intents

None.

#### Accessibility

| Role                      | Named by | Described by | Reports |
| ------------------------- | -------- | ------------ | ------- |
| None. Its text names Root | None     | None         | None    |

#### Styling state

None.

#### Behaviour

None. Composition says how it shows.

### LoadingIndicator

#### State

None.

#### API

| Name    | Type | Default  | Description              |
| ------- | ---- | -------- | ------------------------ |
| content | Any  | Required | What shows while loading |

#### Intents

None.

#### Accessibility

| Role   | Named by | Described by | Reports |
| ------ | -------- | ------------ | ------- |
| Hidden | None     | None         | None    |

#### Styling state

None.

#### Behaviour

None. Composition says when it shows.

### Composition

#### Shared

| Value     | Owner | Read by                                           |
| --------- | ----- | ------------------------------------------------- |
| `loading` | Root  | Icon, StartIcon, EndIcon, Label, LoadingIndicator |
| `icon`    | Root  | Icon, StartIcon, EndIcon, Label                   |

#### How it works

1. While loading, Icon, StartIcon and EndIcon are removed and LoadingIndicator
   shows in their place.
2. With `icon`, Icon shows it. StartIcon and EndIcon are removed, and Label
   becomes a name only assistive technology reads.
3. While loading without `icon`, Label keeps its place but isn't shown, so the
   button keeps its size.

#### Constraints

None. Composition removes what `icon` replaces.

## Styled

### Parts

```text
Button
```

| Part   | Built from                                              | What it adds                                                                    |
| ------ | ------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Button | Root, Icon, StartIcon, Label, EndIcon, LoadingIndicator | Lays the parts out in one row, and fills LoadingIndicator with `...` over Label |

Where a driver can render Button as another element, such as a link, every part
renders inside that element, icons included.

### API

| Part   | Name                                     | Type                                                                                        | Default    | Description                      | Fills     |
| ------ | ---------------------------------------- | ------------------------------------------------------------------------------------------- | ---------- | -------------------------------- | --------- |
| Button | content                                  | Text or rich content                                                                        | Required   | What the button says             | Label     |
| Button | `startIcon`                              | Icon                                                                                        | None       | Decorative icon before the label | StartIcon |
| Button | `endIcon`                                | Icon                                                                                        | None       | Decorative icon after the label  | EndIcon   |
| Button | `variant`                                | `default` · `secondary` · `error` · `destructive` · `outline` · `dashed` · `ghost` · `link` | `default`  | Visual style                     | None      |
| Button | `size`                                   | `sm` · `default` · `lg`                                                                     | `default`  | Height                           | None      |
| Button | `disabled`, `loading`, `icon`, `onPress` | As in Root                                                                                  | As in Root | Passed through                   | Root      |

### Reference look

#### Layout

- Content sits in one row, centred: StartIcon, Label, EndIcon. The label doesn't
  wrap. With `icon`, Icon sits alone in the centre.
- Corner radius is `radius-base`.
- Every variant but `link` has a `border-width-default` border. It is
  transparent unless the variant draws one, so all variants are the same size.
- The label uses `label-default` typography.
- Icons are one size at every button size, and their stroke weight follows the
  icon size.

#### Variants

| Variant       | Background             | Text                        | Border                   | Hover                        | Pressed                       |
| ------------- | ---------------------- | --------------------------- | ------------------------ | ---------------------------- | ----------------------------- |
| `default`     | `primary-background`   | `primary-foreground`        | None                     | `primary-background-hover`   | `primary-background-active`   |
| `secondary`   | `secondary-background` | `secondary-foreground`      | None                     | `secondary-background-hover` | `secondary-background-active` |
| `error`       | None                   | `error-subtle-foreground`   | None                     | `error-subtle-hover`         | `error-subtle-active`         |
| `destructive` | `error-background`     | `error-foreground`          | None                     | `error-background-hover`     | `error-background-active`     |
| `outline`     | `container`            | `foreground`                | Solid, `border-default`  | `container-hover`            | `container-active`            |
| `dashed`      | `container`            | `foreground`                | Dashed, `border-default` | `container-hover`            | `container-active`            |
| `ghost`       | None                   | `foreground`                | None                     | `container-hover`            | `container-active`            |
| `link`        | None                   | `primary-subtle-foreground` | None                     | Underline                    | No change                     |

Hover and Pressed name the background, except for `link`.

Disabled and loading buttons switch to these colours, at full opacity.

| Variant       | Background           | Text                  | Border            |
| ------------- | -------------------- | --------------------- | ----------------- |
| `default`     | `primary-disabled`   | `primary-foreground`  | None              |
| `secondary`   | `secondary-disabled` | `disabled-foreground` | None              |
| `error`       | None                 | `disabled-foreground` | None              |
| `destructive` | `error-disabled`     | `error-foreground`    | None              |
| `outline`     | `secondary-disabled` | `disabled-foreground` | `border-disabled` |
| `dashed`      | `disabled`           | `disabled-foreground` | `border-disabled` |
| `ghost`       | None                 | `disabled-foreground` | None              |
| `link`        | None                 | `disabled-foreground` | None              |

`link` has no padding and no minimum height, so it is as tall as its label. It
doesn't shrink when pressed.

#### Sizes

`sm`, `default` and `lg` are three minimum heights, smallest to largest, with
inline padding that grows with them. With `icon`, Button is a square, as wide as
its size's height.

#### States

| State           | Appearance                                                                           |
| --------------- | ------------------------------------------------------------------------------------ |
| `hovered`       | The variant's hover background                                                       |
| `pressed`       | The variant's pressed background, and a slight shrink, except for `link`             |
| `focus-visible` | A `focus-default` ring outside the button, with a gap that shows the surface beneath |
| `disabled`      | The variant's disabled colours                                                       |
| `loading`       | The disabled colours, with LoadingIndicator centred over the hidden label            |

Colour and shrink changes ease in briefly.
