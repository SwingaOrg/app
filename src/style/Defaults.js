import { Dimensions } from 'react-native'

import { android, iOS, iPhoneX } from '../utils'

const smallDevice = Dimensions.get('screen').height < 700

// Collects default styling values such as margins, paddings etc. for consistency and better overview
export const modify = value => {
  const screenHeight = Dimensions.get('screen').height
  const modifier = smallDevice ? screenHeight / 700 : 1
  return value * modifier
}

// Platform-default sizes
export const Size = {
  XS: modify(iOS ? 4 : 4),
  S: modify(iOS ? 8 : 8),
  M: modify(iOS ? 16 : 16),
  L: modify(iOS ? 20 : 24),
  XL: modify(iOS ? 32 : 32),
  XXL: modify(iOS ? 44 : 48),
}

// Reoccuring values
const safeAreaInsetTop = 44,
  safeAreaInsetBottom = 34,
  screenPaddingHorizontal = Size.XL,
  screenPaddingVertical = Size.L,
  barHeight = 48

// Platform-default values
const platformDefaults = {
  insetTop: 0,
  insetBottom: 0,

  barHeight: barHeight,

  screenPaddingHorizontal: screenPaddingHorizontal,
  screenPaddingVertical: screenPaddingVertical,

  screenContentExtraPaddingTop: smallDevice ? Size.L : Size.XXL,

  cardPaddingHorizontal: Size.M,
  cardPaddingVertical: Size.M,

  buttonRowPadding: Size.S,
}

// Override Android-specific values
const androidSpecific =
  android &&
  {
    //
  }

// Override iOS-specific values
const iOSSpecific = iOS && {
  insetTop: iPhoneX ? safeAreaInsetTop : 0,
  insetBottom: iPhoneX ? safeAreaInsetBottom : 0,
}

export const Defaults = {
  ...platformDefaults,
  ...androidSpecific,
  ...iOSSpecific,
}
