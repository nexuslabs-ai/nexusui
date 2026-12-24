# Spec template

A spec is the reference you implement a component from and check it against
later. Copy the template below into `specs/<component>.md` and fill in every
section. [`button.md`](button.md) is a filled example.

## Writing rules

- **Headless and Styled are separate.** Each lists its own parts. Headless is
  what the driver layer and headless library implement. Styled is what the
  styled component adds on top.
- **Styled adds no behaviour.** It adds look, arrangement and default content.
  If a styled component seems to need behaviour, that behaviour belongs in
  Headless.
- **Every section is present.** An empty one says "None.", with a reason when
  the reason isn't obvious.
- **Each value is defined once,** in the part that owns it. Composition › Shared
  says which other parts read it.
- **Names are concepts.** Each library uses its platform's idiom, such as
  `onClick` on the web for the spec's `onPress`.
- **Write intents, not keys or gestures.** Press, not Enter or tap.
- **Write start and end, not left and right.**
- **Say when a rule needs a capability some drivers lack:** "Where a driver
  can …".
- **A part that is another component links to that component's spec.**
- **Parts with identical definitions share one section,** such as "StartIcon
  and EndIcon".
- **Leave out** ARIA, CSS, code, file paths, per-driver detail, usage advice,
  history and open questions. NexusUI token names belong in Reference look.

## Sections

| Section                               | Holds                                                                                                |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Headless › Parts                      | The headless parts as a tree, and one line on what each is                                           |
| Headless › _Part_ › State             | State this part owns: its values, its default, and what changes it                                   |
| Headless › _Part_ › API               | The inputs this part takes                                                                           |
| Headless › _Part_ › Intents           | What a user can do to this part                                                                      |
| Headless › _Part_ › Accessibility     | What assistive technology gets from this part                                                        |
| Headless › _Part_ › Styling state     | The state names a style can react to on this part, and when each is on                               |
| Headless › _Part_ › Behaviour         | Rules a user or a screen reader can observe on this part alone                                       |
| Headless › Composition › Shared       | The common ground: values one part owns that other parts read                                        |
| Headless › Composition › How it works | Rules that span parts                                                                                |
| Headless › Composition › Constraints  | Combinations of parts and API that aren't allowed                                                    |
| Styled › Parts                        | The styled parts as a tree, the headless parts each is built from, and the default content each adds |
| Styled › API                          | The styled API, and the headless part or input each entry fills                                      |
| Styled › Reference look               | The look every styled component reproduces with NexusUI tokens                                       |

In Accessibility, Role is a role such as Button, Dialog or Tab. It can also be
Hidden, for a part assistive technology doesn't get, or None, for a part it
gets only through its parent, such as a label that names it.

## Template

````markdown
# <Component>

<One sentence: what it is.>

## Headless

### Parts

```text
Root
├── <Part>          optional
├── <Part>          one per <item>
└── <Part>
```

| Part   | What it is |
| ------ | ---------- |
| Root   |            |
| <Part> |            |

### Root

#### State

| State | Values | Default | Changed by |
| ----- | ------ | ------- | ---------- |

#### API

| Name | Type | Default | Description |
| ---- | ---- | ------- | ----------- |

#### Intents

| Intent | What it does |
| ------ | ------------ |

#### Accessibility

| Role | Named by | Described by | Reports |
| ---- | -------- | ------------ | ------- |

#### Styling state

| State | On when |
| ----- | ------- |

#### Behaviour

1. <What a user or a screen reader observes, and when.>

### <Part>

<The same six sections as Root.>

### Composition

#### Shared

| Value | Owner | Read by |
| ----- | ----- | ------- |

#### How it works

1. <A rule that spans parts.>

#### Constraints

1. <A combination that isn't allowed.>

## Styled

### Parts

```text
<Styled part>
```

| Part          | Built from | What it adds |
| ------------- | ---------- | ------------ |
| <Styled part> |            |              |

### API

| Part | Name | Type | Default | Description | Fills |
| ---- | ---- | ---- | ------- | ----------- | ----- |

### Reference look

#### Layout

#### Variants

#### Sizes

#### States

| State | Appearance |
| ----- | ---------- |
````
