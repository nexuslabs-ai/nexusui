# NexusUI

NexusUI aims to be the open standard for building every interface, on every platform.

> **Early work.** NexusUI isn't ready to use. Nothing is published yet, Button is the only component, and everything can change, including the name. For a design system you can use today, see [nxds](https://github.com/nexuslabs-ai/nxds).

## What it is

Every component has one design, written natively for each platform in that platform's own language:

- **One spec** says what a component does and how it looks. See [Button](specs/button.md).
- **Headless libraries** give you the behaviour and accessibility, with no styling.
- **Styled components** are files you copy into your app and own.

| Platform        | Headless                       | Styled                            |
| --------------- | ------------------------------ | --------------------------------- |
| React           | `packages/react`               | `packages/react-ui`               |
| Angular         | `packages/angular`             | `packages/angular-ui`             |
| React Native    | `packages/react-native`        | `packages/react-native-ui`        |
| SwiftUI         | `Nexus` in `packages/swiftui`  | `NexusUI` in `packages/swiftui`   |
| Jetpack Compose | `:nexus` in `packages/compose` | `:nexus-ui` in `packages/compose` |

[ARCHITECTURE.md](ARCHITECTURE.md) explains how the layers fit together, and which platforms come next.

## Try it

```bash
make setup   # install everything, and the browsers the tests run in
make dev     # open Storybook at http://localhost:6006
```

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) covers setup, tests and adding a component. Everyone follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE) © Nexus Labs
