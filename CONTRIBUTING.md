# Contributing to NexusUI

Project overview lives in [`README.md`](README.md). This is the day-to-day handbook — how to set up, run the dev servers, test, and ship.

**Everything routes through `make`.** Run `make help` for the full list. Prefer the `make` targets over raw `pnpm` / `turbo`: they wrap the flags everyone should be using (turbo filters, the docs-MCP lifecycle, the pre-push gate) so the workflow stays consistent across the team.

## Your first contribution

1. Fork the repo, clone your fork and run `make setup`.
2. Run `make dev`. Storybook opens at http://localhost:6006.
3. Pick an issue labelled [good first issue](https://github.com/nexuslabs-ai/nexusui/labels/good%20first%20issue). Comment on it, and wait for a maintainer to assign you before you start.
4. Make your change. To run one story file's tests, pass its path: `pnpm exec vitest run --project=storybook packages/react-ui/src/components/button/Button.stories.tsx`.
5. Run `make verify`, then open a pull request. The template asks what changed, which issue it closes and how you tested it.

## AI tools

AI tools are welcome. The agents, skills and rules in `.claude/` are for Claude Code. You're responsible for everything you submit, so read it, run it and be ready to explain it in review.

- A person stands behind every PR, issue and comment. Don't let an agent open or post anything on its own.
- For a `good first issue`, comment first and wait to be assigned. We close PRs for issues assigned to someone else.
- We close PRs, issues and security reports that look generated and unchecked, without a review. If it keeps happening, we block the account.

## Prerequisites

- **Node** ≥ 22.18 (see `.nvmrc`)
- **pnpm** — pinned via `packageManager` in `package.json` (`pnpm@10.12.1`)
- **Docker Desktop** — optional, for the docs-MCP server only
- **Xcode** ≥ 26 on macOS 26, with the iOS, tvOS, visionOS and watchOS simulators — for the SwiftUI and React Native tests only
- **JDK** ≥ 17 and the **Android SDK**, with `ANDROID_HOME` set — for the Compose and React Native tests only

## Setup

```bash
make setup        # install all workspace deps + the Playwright browsers tests run in
```

That's the whole first-time setup. It also wires the Husky pre-commit hook, which formats and `ui:`-lints your staged files on every commit.

## Workspace layout

Each layer is described in [`ARCHITECTURE.md`](ARCHITECTURE.md).

| Path                       | Purpose                                                                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `specs`                    | Framework and platform agnostic component specs, such as [`button.md`](specs/button.md), and their [`TEMPLATE.md`](specs/TEMPLATE.md) |
| `packages/tokens`          | `tokens.json` and the generator that writes each platform's token file                                                                |
| `packages/dom`             | `@nexusui-so/dom`: the DOM driver layer                                                                                               |
| `packages/react`           | `@nexusui-so/react`: headless React parts, on `@nexusui-so/dom`                                                                       |
| `packages/react-ui`        | `@nexusui-so/react-ui`: the styled React components and their stories                                                                 |
| `packages/angular`         | `@nexusui-so/angular`: headless Angular directives, spartan brain-style                                                               |
| `packages/angular-ui`      | `@nexusui-so/angular-ui`: the styled Angular components, spartan helm-style                                                           |
| `packages/react-native`    | `@nexusui-so/react-native`: the React Native driver layer and headless parts                                                          |
| `packages/react-native-ui` | `@nexusui-so/react-native-ui`: the styled React Native components                                                                     |
| `packages/swiftui`         | `Nexus`: a Swift package with the SwiftUI driver layer and headless parts                                                             |
| `packages/swiftui-ui`      | `NexusUI`: a Swift package with the styled SwiftUI components                                                                         |
| `packages/compose`         | `so.nexusui:nexus`: an Android library with the Compose driver layer and headless parts                                               |
| `packages/compose-ui`      | `nexus-ui`: an Android library with the styled Compose components                                                                     |
| `packages/eslint-plugin`   | `@nexusui-so/eslint-plugin`: the rules that enforce NexusUI conventions                                                               |
| `docs-mcp`                 | The docs-MCP server image (see [AI Documentation MCP](#ai-documentation-mcp-nxds-docs-mcp))                                           |

`@nexusui-so/dom` and `@nexusui-so/react` build to `dist`. Inside this repo, the tests, Storybook and your editor read their source instead, through the `@nexusui-so/source` export condition, so you don't rebuild after an edit.

## Day-to-day

Pick the surface you're working on — each is one `make` command that turbo orchestrates (parallel servers, prefixed logs, one Ctrl-C stops all):

| Command        | Brings up                                                                   |
| -------------- | --------------------------------------------------------------------------- |
| `make dev`     | **Storybook** — the component catalog + interaction tests. The 90% surface. |
| `make dev-all` | everything: storybook + all package watchers                                |

If you use Claude Code, run **`make up`** so the docs-MCP is available to it (see [AI Documentation MCP](#ai-documentation-mcp-nxds-docs-mcp)).

## Before you push

```bash
make verify       # the full gate: lint + format check + typecheck + tests
```

`make verify` is what CI gates on, run locally. For the fast inner loop:

- `make lint` — ESLint (cheap; run it constantly)
- `make typecheck` — `tsc` across the packages
- `pnpm test:unit` — just the unit tests (`cn` merge, ESLint rules)
- `pnpm --filter @nexusui-so/react test` — one headless package's tests, in three browsers
- `pnpm test:storybook:ui` — the interactive debugger when a story's `play` function fails

The pre-commit hook already formats and `ui:`-lints staged files, so you rarely format by hand (`pnpm format` does a full-tree pass if you want one).

`make verify` leaves out the React Native, SwiftUI and Compose tests, because they need Xcode and the Android SDK. CI runs them. After changing `@nexusui-so/react-native`, `Nexus` or `so.nexusui:nexus`, [run them yourself](#running-tests).

After changing `NexusUI`, run `packages/swiftui-ui/scripts/build.sh`. It builds both SwiftUI packages for every Apple platform, as CI does.

After changing `nexus-ui`, run `./gradlew assembleDebug` in `packages/compose-ui`. It builds both Compose packages, as CI does.

## Make targets

`make help` prints these with descriptions. The full set:

| Group        | Targets                                               |
| ------------ | ----------------------------------------------------- |
| **Setup**    | `setup` · `fresh` (clean + install + build) · `clean` |
| **Dev**      | `dev` · `dev-all`                                     |
| **Build**    | `build`                                               |
| **Quality**  | `lint` · `typecheck` · `verify`                       |
| **Docs MCP** | `up` · `down` · `serve` · `publish`                   |

Anything not wrapped is still a plain pnpm script (`pnpm test`, `pnpm test:storybook:ui`, `pnpm audit:turbo-outputs`).

---

## Testing

A single story file (`*.stories.tsx` in `@nexusui-so/react-ui`) does four jobs: autodocs renders it as visual
documentation, `argTypes` makes it an interactive playground, its `play`
function runs as a behaviour test in real Chromium, and addon-a11y runs
axe-core against it with `test: 'error'` so any violation fails.

You don't write a separate `*.test.tsx` for a styled component: no Vitest
project picks one up.

`@nexusui-so/dom`, `@nexusui-so/react` and `@nexusui-so/angular` each keep their own tests beside
the code they test, and share no test code. The tests run in Chromium, Firefox
and WebKit, never in jsdom. A component
has two files: `button.test.tsx` for how a developer uses it, and
`button.a11y.test.tsx` for the person using the finished app.

`@nexusui-so/react-native` has the same two files per component. They run on an
iPhone and an iPad simulator, and an Android emulator, with
[React Native Harness](https://react-native-harness.dev), inside the app in
`packages/react-native/test/app`. A few things differ from the web:

- Find a part by its `testID`. [`test/view.ts`](packages/react-native/test/view.ts) checks what a person can see and what a screen reader is given, which the app reads from the native view.
- A test that only makes sense on Android goes in `button.a11y.android.test.tsx`.
- The first Android run downloads a system image and creates the emulator, so it takes a few minutes longer.

`Nexus` uses [Swift Testing](https://developer.apple.com/documentation/testing),
in `packages/swiftui/Tests`. Its two files per component are `ButtonTests.swift`
and `ButtonAccessibilityTests.swift`. They run on a Mac and on iPhone, iPad, Apple
TV, Apple Vision Pro and Apple Watch simulators, inside one empty app in
`packages/swiftui/Tests/App`:

- To run or debug a test in Xcode, open `packages/swiftui/Tests/App/TestApp.xcodeproj`.
- [`Screen`](packages/swiftui/Tests/NexusTests/Screen.swift) shows a view on a real screen, presses it with the device's own input (a mouse, a finger or the Apple TV remote), and gives what a person sees and what assistive technology is told. Press a button while its view is the one showing: a finger can't reach what another view covers. If platforms do the same thing in different ways, `Screen` hides the difference.
- A test runs on every platform. Only behaviour that some platforms don't have goes in a file of its own, such as `DialogTests+Mac.swift`, inside `#if os(macOS)`.
- Put each suite inside `ScreenTests`, so that tests run one at a time.
- Give a part a `Swatch` colour to check that it shows, and how wide it is.

`so.nexusui:nexus` uses [Compose's own test library](https://developer.android.com/develop/ui/compose/testing),
in `packages/compose/src/androidTest`. Its two files per component are `ButtonTest.kt`
and `ButtonAccessibilityTest.kt`. They run on a phone and a tablet emulator, which
Gradle creates, starts and stops, with no test app:

- To run or debug a test in Android Studio, open `packages/compose`.
- [`Screen.kt`](packages/compose/src/androidTest/kotlin/so/nexusui/Screen.kt) gives what a person sees, by `Swatch` colour, and what Android tells a screen reader. Don't check a name with Compose's own finders: they still list text that Android drops.
- The first run downloads a system image and creates the emulators, so it takes a few minutes longer.

Two kinds of unit test exist as well, both under the `unit` project:
the NexusUI `cn` merge (`packages/react-ui/src/lib/utils.test.ts`) and the ESLint
plugin's rules (`packages/eslint-plugin/__tests__`). Repo scripts and hooks have no tests of
their own, and nothing uses snapshots.

What earns a test, and how to write one, is in
[`testing.md`](.claude/rules/testing.md). Read it before you add a test.

### Running tests

`make verify` runs everything here except the React Native, SwiftUI and Compose tests, plus lint, format and typecheck. To run or debug tests directly:

| Command                          | What it does                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------------- |
| `pnpm test`                      | every vitest project — `unit`, `storybook` and the headless packages                        |
| `pnpm test:unit`                 | unit only — `cn` merge, ESLint rules                                                        |
| `pnpm test:headless`             | `@nexusui-so/dom`, `@nexusui-so/react` and `@nexusui-so/angular` in three browsers          |
| `pnpm test:react-native:ios`     | `@nexusui-so/react-native` on iPhone and iPad simulators                                    |
| `pnpm test:react-native:android` | `@nexusui-so/react-native` on an Android emulator                                           |
| `pnpm test:swiftui`              | `Nexus` on a Mac and on iPhone, iPad, Apple TV, Apple Vision Pro and Apple Watch simulators |
| `pnpm test:swiftui mac`          | `Nexus` on a Mac only, in seconds; or name `iphone`, `ipad`, `tv`, `vision`, `watch`        |
| `pnpm test:compose`              | `so.nexusui:nexus` on a phone and a tablet Android emulator                                 |
| `pnpm test:storybook`            | every story's play function in a real browser                                               |
| `pnpm test:storybook:ui`         | **debugger** — Vitest's interactive UI when a play function fails                           |

The first storybook-project run launches Storybook in the background — the cold start takes a few extra seconds.

---

## Add a component

1. Copy the shape of [`button.tsx`](packages/react-ui/src/components/button/button.tsx) for variants and sizes.
2. Create `packages/react-ui/src/components/{name}/{name}.tsx` and `{Name}.stories.tsx`. A component folder has no `index.ts`.
3. Export it from `packages/react-ui/src/index.ts`.
4. Tag at least one story `docs`.

Style it with semantic tokens and the `ui:` prefix, and put `data-slot` on every element. `pnpm lint` catches most mistakes.

### Before you open the PR

Run `make verify`.

`{Name}.stories.tsx` is copied into apps with the component, so a check that passes only with our classes or sizes goes in `{Name}.test.stories.tsx`.

## Change a token

Tokens live in [`packages/tokens/tokens.json`](packages/tokens/tokens.json), in the [DTCG format](https://www.designtokens.org/TR/2025.10/format/), light theme only. Edit it, then run `pnpm --filter @nexusui-so/tokens generate` to rewrite each platform's token file. CI fails when a generated file is out of date. Add a token only when a component uses it.

---

## AI Documentation MCP (nxds-docs-mcp)

A local documentation server keeps Claude Code on the exact library versions used here (React 19, Tailwind v4, Storybook 10, Vitest 4, …) instead of stale training data. It ships as a pre-indexed Docker image, so there's nothing to scrape locally. NexusUI and [nxds](https://github.com/nexuslabs-ai/nxds) share the image, so publishing an update changes it for both.

### Teammates — use it

Requires Docker. One command brings it up:

```bash
make up           # pull the published image + run it at http://localhost:6282
```

`.mcp.json` connects Claude Code automatically — no further setup. Stop it with `make down`. After a maintainer publishes an update, rerun `make up`.

> The image is public (read-only), so `make up` pulls it anonymously — no auth needed. Registry login (`pnpm docs:login`, with the bot credentials) is only for maintainers **publishing** an update; see below.

### Maintainers — update it

`make publish` pushes the image as `nexuslabs-ai-bot`. Add that account to `gh` once: run `gh auth login --scopes write:packages` with the bot's credentials (ask a maintainer), then `gh auth switch --user <your-account>` so your own account stays active.

```bash
make serve        # local docs-mcp server + web dashboard at :6282 for indexing
# add/refresh libraries via the dashboard or the scrape_docs tool, then:
make publish      # login → export DB → build image → push to GHCR
```

The index DB ships **inside** the image, never in git — the live index is the source of truth, and `list_libraries` shows what's in it.

### Lifecycle reference

| make           | wraps                                                 | role                               |
| -------------- | ----------------------------------------------------- | ---------------------------------- |
| `make up`      | `docs:pull` + `docs:start`                            | teammate — run the published index |
| `make down`    | `docs:stop`                                           | teammate — stop it                 |
| `make serve`   | `docs:serve`                                          | maintainer — local indexing server |
| `make publish` | `docs:login` + `docs:publish` (export → build → push) | maintainer — ship an update        |

The rule that mandates querying it lives in [`.claude/rules/docs-mcp.md`](.claude/rules/docs-mcp.md).

## Browser MCP (chrome-devtools)

`.mcp.json` starts `chrome-devtools-mcp`, which launches Google Chrome stable. If you don't have Chrome, or want another Chromium browser, point the server at it in its own config file. On macOS, for Brave:

```json
{
  "executablePath": "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
}
```

| OS            | Config file                                                                 |
| ------------- | --------------------------------------------------------------------------- |
| macOS / Linux | `$XDG_CONFIG_HOME/cd4a/config.json`, else `~/.config/cd4a/config.json`      |
| Windows       | `%LOCALAPPDATA%\Google\cd4a\config.json`, else `~/.config/cd4a/config.json` |

The file applies in every MCP client, so you don't edit the repo config. A user-level `chrome-devtools` entry in Claude Code doesn't work, because the project config wins. Make the file and its folder read-only to agents. An agent that edits the file controls the browser, its flags and the URLs it may open.

---

## Authoritative specs

This handbook is the on-ramp. The cross-platform design is in [`ARCHITECTURE.md`](ARCHITECTURE.md). The canonical conventions live in [`.claude/rules/`](.claude/rules/) — there is no root `CLAUDE.md`. When this doc and a rule file disagree, the rule file wins.

- [`testing.md`](.claude/rules/testing.md) — what to test, and how
- [`github.md`](.claude/rules/github.md) — branch naming, PR title/body conventions, posting reviews
