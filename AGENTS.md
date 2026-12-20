This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint on the modified files when done but ignore eventual import errors that are irrelevant to the currently given task as these will be corrected down the line.

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.config.js` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Tasks

This project is a repackaging of an older bare react-native project that used React Native version `0.70.6`. The end goal is to make it run in the current version of Expo SDK. References to and implementations of old libraries and changed functions will be replaced and updated step by step so there will most likely be import errors along the way. Disregard errors not relevant to the currently given task.

## Replaced dependencies

- `react-native-push-notification`, `@react-native-community/push-notification-ios`and `react-native-permissions` will be replaced by `expo-notifcations`.
- `react-native-vector-icons` will be replaced by `@react-native-vector-icons/material-icons`.
- `react-native-swiper` will be replaced by `react-native-reanimated-carousel` for image content carousels and `react-native-pager-view` for full screen slides.
- `react-native-easy-toast` will be replaced by `react-native-toast-message`.
- `react-native-localize` will be replaced by `expo-localization`.
- `react-native-status-bar-height` will be replaced by `react-native-safe-area-context`.
- `react-native-keyboard-aware-scroll-view` will be replaced by `react-native-keyboard-controller`.
- `react-native-render-html` will be replaced by `@native-html/render`.

## Dependency version changes

The old project package json file has been included as `old_package.json` for reference and can be used to compare older and newer versions of dependencies.