# Architecture

NexusUI gives developers headless libraries that work like Radix in every
framework, and shadcn-style components on top of them. Behind those sit one spec
and one behaviour layer per driver, written in that driver's own language.

## The four layers

| Layer            | Written            | What it is                                           |
| ---------------- | ------------------ | ---------------------------------------------------- |
| Spec             | Once               | A reference, not code. Nothing here ships in an app. |
| Driver layer     | Once per driver    | The behaviour, in the driver's own language.         |
| Headless library | Once per framework | Public state and parts, in the framework's idiom.    |
| Styled component | Once per component | A file the user owns, styled with NexusUI tokens.    |

```mermaid
flowchart TD
  Spec[Spec]
  Spec --> DOM[DOM driver layer · TypeScript]
  Spec --> RN[React Native · TypeScript]
  Spec --> SwiftUI[SwiftUI · Swift]
  Spec --> Compose[Compose · Kotlin]
  DOM --> React[React · Radix's API] & Vue & Angular & Svelte & Solid
```

## Spec

The spec is the reference you build a component from and check it against
later. Code and tests don't import it or cite it. Component specs live in
[`specs/`](specs/), written from [`TEMPLATE.md`](specs/TEMPLATE.md).

### Headless

What the driver layer and headless library implement. It lists the parts, then
defines each part's state, API, intents, accessibility, styling states and
behaviour. Composition says how the parts work together, including the values
one part shares with the others. No keys, no ARIA and no CSS. How a driver maps
them to input, accessibility and styling is that driver's code.

Driver-only mechanics stay out of the spec. On the DOM that means scroll lock,
focus guards, portals and hiding the rest of the page. SwiftUI and Compose do
these themselves. They live in that driver's own code and tests.

### Styled

What the styled component adds on top: its own parts and API, built from the
headless parts, and the reference look every styled component reproduces with
NexusUI tokens. Styled adds no behaviour.

### Where the spec pays

| Kind            | Components                                | What the spec holds                                                                                  |
| --------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Logic-heavy     | Select, Combobox, Menu, Date Picker, Tree | Most of the behaviour: highlighting, typeahead, filtering, date maths                                |
| Mechanics-heavy | Dialog, Tooltip, Popover                  | A few rules, plus part and state names. The rest is DOM mechanics that native platforms already have |

## Driver layer

The driver layer is a component's behaviour, written once per driver in that
driver's own language.

| Holds                | Such as                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------ |
| Logic                | Typeahead, selection, collections, positioning maths                                                   |
| Mechanics            | Focus scope, dismissal, scroll lock, hiding the rest of the page, roving focus                         |
| Internal state       | Typeahead buffer, highlighted item, submenu grace area, tooltip delay groups, pointer or keyboard mode |
| Page-wide registries | Layer stack, scroll-lock count                                                                         |

Driver layers share no code, even two in the same language. The DOM and React
Native layers are both TypeScript and each keeps its own logic, so work on one
never waits on the other.

### Driver layers NexusUI builds

NexusUI builds four driver layers. Each is the top choice on its devices, with
native performance and the largest community there. A library ships for its
first targets and is tested on each of them. Its other devices come later.

| Driver layer | Language   | Headless libraries                 | First targets                                        | Later                                                                            |
| ------------ | ---------- | ---------------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------- |
| DOM          | TypeScript | React, Vue, Angular, Svelte, Solid | Browsers                                             | Desktop apps on Electron, WebView2 or Tauri, Samsung and LG TVs, in-app surfaces |
| SwiftUI      | Swift      | SwiftUI, in the same package       | iPhone, iPad, Mac, Apple Watch, Apple TV, Vision Pro | None                                                                             |
| Compose      | Kotlin     | Compose, in the same package       | Android phones and tablets                           | Wear OS, Android TV, Android XR, parked cars                                     |
| React Native | TypeScript | React Native, in the same package  | iOS and Android                                      | Windows and macOS through Microsoft's ports, Quest, Fire TV Vega OS, HarmonyOS   |

Compose means Jetpack Compose on Android. Compose Multiplatform's desktop and
iOS targets draw their own pixels, so they are not targets.

### Driver layers NexusUI doesn't build

| Status      | Driver layers                             | Why                                                                                                  |
| ----------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Later       | Flutter (mobile only), Qt, Terminal (Ink) | Each leads in its own space, but none is a first choice for most apps                                |
| By choice   | ArkUI, Roku, Garmin, Zepp                 | The only option on their devices, but each market is small                                           |
| Not needed  | Tizen                                     | Samsung TV apps are web apps by default, and DOM covers them                                         |
| Not planned | WinUI, game engines                       | React Native for Windows reaches native Windows. Unity and Unreal are game engines, not UI libraries |

No library can run on CarPlay or Android Auto (the car draws fixed templates),
in HTML email, or on closed devices (Fitbit, Kindle, carmaker systems, appliance
screens, Nest Hub).

## Headless library

The headless library gives a framework the component's public state and parts,
with no styling.

| Holds        | Such as                                      |
| ------------ | -------------------------------------------- |
| Public state | Controlled and uncontrolled                  |
| API          | Parts and props in the framework's idiom     |
| Rendering    | Presence, portals, composition, context, IDs |

On the DOM, each framework has its own headless library on the one DOM driver
layer. `@nexusui-so/react` has Radix-style parts. The part a user presses renders
as another element through `render`, such as `render={<a href="/docs" />}`. On
React Native, SwiftUI and Compose, the headless library lives in the driver
layer's package.

## Styled component

The styled component is a file the user owns. It styles the headless library's
parts with classes, variants and NexusUI tokens, and reproduces its spec's
reference look.

The theme supplies only tokens and utilities, and never targets a component. A
component's look stays in its own file.

`packages/tokens` writes every styled package's token file from one
`tokens.json`.

## Packages

| Layer             | DOM                                              | React Native                  | SwiftUI       | Compose            |
| ----------------- | ------------------------------------------------ | ----------------------------- | ------------- | ------------------ |
| Driver layer      | `@nexusui-so/dom`                                | `@nexusui-so/react-native`    | `Nexus`       | `so.nexusui:nexus` |
| Headless library  | `@nexusui-so/react`, `@nexusui-so/angular`       | In the driver package         | In the driver | In the driver      |
| Styled components | `@nexusui-so/react-ui`, `@nexusui-so/angular-ui` | `@nexusui-so/react-native-ui` | `NexusUI`     | `nexus-ui`         |

## Rules

1. **Every library uses its driver layer, React included.** No library keeps its
   own copy of a behaviour.
2. **The driver layer never owns public state.** `open`, `value` and `checked`
   live in the framework. The driver layer keeps only interaction state, such as
   the typeahead buffer.
3. **One driver layer per page.** The layer stack and scroll-lock count are
   page-wide, so two copies would disagree. Nothing touches the DOM at import,
   so server rendering works.
4. **State names for styling are set once, in the spec.** Each driver layer
   encodes them one way for all its frameworks (data attributes and CSS
   variables on the DOM), so styled files differ only in syntax.
5. **Every library is tested on its first targets.** Tests run where the
   library ships: a real browser, a Mac, an Apple simulator, an Android emulator.
   A stand-in doesn't count, such as Node with mocked native views or a desktop
   build of a mobile toolkit. Apple Watch is the exception: `Nexus` is only built
   for it, because a test there can't show a view without a separate app.
6. **Driver layers and headless libraries use no third-party code.** They
   depend only on their platform and framework. Radix and Base UI are source to
   read, not packages to install.
