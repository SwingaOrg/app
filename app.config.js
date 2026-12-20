export default config => {
  const appFlavor = process.env.EXPO_PUBLIC_APP_FLAVOR
  const apiUrl = process.env.EXPO_PUBLIC_API_URL

  if (!appFlavor) {
    throw new Error('EXPO_PUBLIC_APP_FLAVOR is not set')
  } else if (appFlavor !== 'stage' && appFlavor !== 'production') {
    throw new Error('EXPO_PUBLIC_APP_FLAVOR is not valid')
  } else if (!apiUrl) {
    throw new Error('EXPO_PUBLIC_APP_FLAVOR or EXPO_PUBLIC_API_URL is not set')
  }

  const appId =
    appFlavor === 'stage'
      ? 'se.swingabazaar.swinga.stage'
      : 'se.swingabazaar.swinga'
  const appName = appFlavor === 'stage' ? 'Swinga Stage' : 'Swinga'

  return {
    ...config,
    name: appName,
    slug: 'swinga',
    version: '1.12.0',
    platforms: ['ios', 'android'],
    orientation: 'portrait',
    userInterfaceStyle: 'light',
    extra: {
      apiURL: apiUrl,
      appFlavor: appFlavor,
    },
    ios: {
      bundleIdentifier: appId,
      config: {
        usesNonExemptEncryption: false,
      },
      icon:
        appFlavor === 'stage'
          ? './assets/icons/ios-icon-stage.png'
          : './assets/icons/ios-icon-production.png',
      supportsTablet: true,
    },
    android: {
      package: appId,
      adaptiveIcon: {
        backgroundColor: appFlavor === 'stage' ? '#FF7271' : '#21E8B6',
        foregroundImage: './assets/icons/android-icon-foreground.png',
      },
      googleServicesFile: './assets/configuration/google-services.json',
      predictiveBackGestureEnabled: false,
      versionCode: 1120104,
    },
    plugins: [
      [
        'expo-notifications',
        {
          defaultChannel: 'swinga',
          icon: './assets/icons/android-icon-notification.png',
        },
      ],
      [
        'expo-font',
        {
          fonts: [
            './assets/fonts/Raleway-Bold.ttf',
            './assets/fonts/Raleway-ExtraBold.ttf',
          ],
        },
      ],
      '@react-native-vector-icons/material-icons',
      [
        'expo-localization',
        {
          supportedLocales: ['en', 'sv'],
        },
      ],
      [
        'react-native-fbsdk-next',
        {
          appID: process.env.FACEBOOK_APP_ID,
          clientToken: process.env.FACEBOOK_CLIENT_TOKEN,
          displayName: appName,
          advertiserIDCollectionEnabled: false,
          autoLogAppEventsEnabled: false,
          isAutoInitEnabled: true,
        },
      ],
      './plugins/withAndroidReleaseSigning',
    ],
  }
}
