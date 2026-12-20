import {
  adapt,
  android,
  iPhoneX,
  getPortraitDimensions,
  getWindowDimensions,
} from '../utils'

export const sizes = {
  XS: adapt(4),
  S: adapt(8),
  M: adapt(16),
  L: adapt(24),
  XL: adapt(32),
  XXL: adapt(48),
}

export const portraitWidth = getPortraitDimensions().width
export const portraitHeight = getPortraitDimensions().height
export const screenWidth = getWindowDimensions().width
export const screenHeight = getWindowDimensions().height

export const tabBarHeight = 50

export const barHeight = 48
export const buttonHeight = adapt(android ? 40 : 44)
export const safeAreaTop = iPhoneX ? 44 : 0
export const safeAreaBottom = iPhoneX ? 34 : 0

export const screenPaddingHorizontal = adapt(24)
export const screenPaddingVertical = adapt(24)
export const screenSafeAreaPadding = iPhoneX
  ? safeAreaBottom + sizes.M
  : screenPaddingVertical

export const cardPaddingHorizontal = adapt(16)
export const cardPaddingVertical = adapt(16)
