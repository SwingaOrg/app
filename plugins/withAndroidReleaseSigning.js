const fs = require('fs')
const path = require('path')

const {
  AndroidConfig,
  createRunOncePlugin,
  withAppBuildGradle,
  withDangerousMod,
  withGradleProperties,
} = require('expo/config-plugins')

const KEYSTORE_SOURCE = './assets/configuration/swinga.keystore'
const KEYSTORE_DEST = 'app/swinga.keystore'

const getReleaseSigningEnv = () => ({
  SWINGA_RELEASE_STORE_FILE: process.env.SWINGA_RELEASE_STORE_FILE,
  SWINGA_RELEASE_KEY_ALIAS: process.env.SWINGA_RELEASE_KEY_ALIAS,
  SWINGA_RELEASE_STORE_PASSWORD: process.env.SWINGA_RELEASE_STORE_PASSWORD,
  SWINGA_RELEASE_KEY_PASSWORD: process.env.SWINGA_RELEASE_KEY_PASSWORD,
})

const RELEASE_SIGNING_CONFIG = `
        release {
            if (project.hasProperty('SWINGA_RELEASE_STORE_FILE')) {
                storeFile file(SWINGA_RELEASE_STORE_FILE)
                storePassword SWINGA_RELEASE_STORE_PASSWORD
                keyAlias SWINGA_RELEASE_KEY_ALIAS
                keyPassword SWINGA_RELEASE_KEY_PASSWORD
            }
        }
    `

const withAndroidReleaseSigning = config => {
  config = withReleaseKeystore(config)
  config = withReleaseSigningGradle(config)
  config = withReleaseSigningProperties(config)
  return config
}

const withReleaseKeystore = config => {
  return withDangerousMod(config, [
    'android',
    async config => {
      if (config.modRequest.introspect) {
        return config
      }

      const sourcePath = path.join(
        config.modRequest.projectRoot,
        KEYSTORE_SOURCE,
      )
      const destinationPath = path.join(
        config.modRequest.platformProjectRoot,
        KEYSTORE_DEST,
      )

      if (!fs.existsSync(sourcePath)) {
        console.warn(
          `[withAndroidReleaseSigning] Keystore file is missing at ${KEYSTORE_SOURCE}. Skipping copy.`,
        )
        return config
      }

      try {
        fs.copyFileSync(sourcePath, destinationPath)
      } catch (error) {
        console.warn(
          `[withAndroidReleaseSigning] Failed to copy keystore to android/app: ${error.message}`,
        )
      }

      return config
    },
  ])
}

const withReleaseSigningGradle = config => {
  return withAppBuildGradle(config, config => {
    if (config.modResults.language !== 'groovy') {
      console.warn(
        '[withAndroidReleaseSigning] app/build.gradle is not groovy. Skipping signing config changes.',
      )
      return config
    }

    let contents = config.modResults.contents

    if (!contents.includes('SWINGA_RELEASE_STORE_FILE')) {
      try {
        contents = AndroidConfig.CodeMod.appendContentsInsideDeclarationBlock(
          contents,
          'signingConfigs',
          RELEASE_SIGNING_CONFIG,
        )
      } catch (error) {
        console.warn(
          `[withAndroidReleaseSigning] Could not add release signingConfigs: ${error.message}`,
        )
      }
    }

    const updatedContents = contents.replace(
      /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/,
      '$1signingConfig signingConfigs.release',
    )

    if (
      updatedContents === contents &&
      !contents.includes('signingConfig signingConfigs.release')
    ) {
      console.warn(
        '[withAndroidReleaseSigning] Could not set release buildType signingConfig to signingConfigs.release.',
      )
    }

    config.modResults.contents = updatedContents
    return config
  })
}

const withReleaseSigningProperties = config => {
  return withGradleProperties(config, config => {
    const missing = []
    let addedBlockSeparator = false
    const releaseSigningEnv = getReleaseSigningEnv()

    for (const [key, value] of Object.entries(releaseSigningEnv)) {
      if (value == null || value === '') {
        missing.push(key)
      }

      const exists = config.modResults.some(
        prop => prop.type === 'property' && prop.key === key,
      )

      if (!exists && !addedBlockSeparator) {
        config.modResults.push({ type: 'empty' })
        addedBlockSeparator = true
      }

      setGradleProperty(config.modResults, key, value ?? '')
    }

    if (missing.length > 0) {
      console.warn(
        `[withAndroidReleaseSigning] Missing env values: ${missing.join(', ')}. gradle.properties entries were written empty.`,
      )
    }

    return config
  })
}

const setGradleProperty = (gradleProperties, key, value) => {
  const existingIndex = gradleProperties.findIndex(
    prop => prop.type === 'property' && prop.key === key,
  )

  if (existingIndex >= 0) {
    gradleProperties[existingIndex].value = value
    return
  }

  gradleProperties.push({
    type: 'property',
    key,
    value,
  })
}

module.exports = createRunOncePlugin(
  withAndroidReleaseSigning,
  'withAndroidReleaseSigning',
  '1.0.0',
)
