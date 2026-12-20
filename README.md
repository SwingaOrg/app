# Swinga

Community-powered sharing app. Borrow from neighbors, rent from local businesses.

## About

The original project is a very old vanilla React Native app. It has been repackaged for Expo, and libraries that were no longer supported have been replaced with newer equivalents. Aside from this, the project has been left as is.

## Getting started

Install dependencies, copy `.env.example` to a local env file, and fill in the required values.

To run the app locally you need [Xcode](https://docs.expo.dev/guides/local-app-overview/) or [Android Studio](https://docs.expo.dev/guides/local-app-overview/). Generate the native projects with:

```bash
npx expo prebuild
```

Then build and run with `npx expo run:ios` or `npx expo run:android`. See Expo’s [local app overview](https://docs.expo.dev/guides/local-app-overview/) for setup of the native toolchains and local builds.

## Release builds

The project is currently not configured for Expo’s EAS. Release builds need to be created manually.

Set the environment variables listed in [`.env.example`](.env.example) before building.

**iOS:** Update the Expo config file (`app.config.js`) with your Apple Developer Team ID, then archive the app in Xcode.

**Android:** Place the keystore and `google-services.json` in `assets/configuration`. Set the Android signing variables from `.env.example`, run prebuild, and create a release build.

## Known issues and things to know

- **Plain JavaScript.** The project is written in plain JavaScript. Converting to TypeScript is recommended.
- **Class and functional components.** The codebase mixes class-based and functional components. Getting rid of class components is recommended.
- **Redux.** Components connect to state with deprecated `connect` APIs. The app uses Redux Saga. Switching to Redux Toolkit and thunks is recommended.
- **Moment.**  The app uses `moment` to parse dates. Changing to a modern library like `date-fns` is recommended.
- **Hard-coded layout values.** Device widths and insets are specified with hard-coded variables. Using `useSafeAreaInsets`, `useHeaderHeight`, or the `Dimensions` API is recommended.
- **Android notifications.** Android notifications are configured for remote data notifications and then presented by scheduling the data as a local notification. If the API would change the notification type to regular message notifications, the app implementation can be simplified.
- **Chat thread updates.** Conversation and chat threads update by re-fetching the thread on an interval. This is not optimal, but the API likely needs sockets or something similar first.
- **Scripts service.** The app uses a convoluted `Scripts` service to run events such as navigation and data fetching in a certain order. Removing it and using direct navigation and for example Redux thunks is recommended.
- **Modal service.** The app uses a Modal service to present dialogs and alerts. The service depends on passing components as function parameters which is not optimal. Removing this service is recommended.
- **Reactotron.** The app is configured for [Reactotron](https://github.com/infinitered/reactotron), a desktop app which can be used for debugging redux state and api requests.

## Agent skills
Agent skills for Expo have been included in the repository.

## License

AGPL-3.0 — see [LICENSE](LICENSE).

You're free to use, modify, and distribute this code. If you run a modified version as a service, you must share your changes under the same license.


## Contributing

Contribution guidelines coming soon. For now, open an issue to start a conversation.
