import { Dimensions, Platform } from 'react-native'

// Note: get('screen') includes the bottom navigation on Android which shouldn't normally be taken into account
export const getWindowDimensions = () => {
  const { width, height } = Dimensions.get('window')
  return { width, height }
}

// Retrieves the dimensions of the window when device is in portrait mode
export const getPortraitDimensions = () => {
  const { width, height } = getWindowDimensions()
  return {
    width: Math.min(width, height),
    height: Math.max(width, height),
  }
}

export const portrait =
  getWindowDimensions().height > getWindowDimensions().width
export const landscape = !portrait

export const android = Platform.OS === 'android'
export const iOS = Platform.OS === 'ios'

const portraitHeight = getPortraitDimensions().height
export const iPhoneX =
  iOS && [812, 844, 852, 874, 896, 926, 932, 956].includes(portraitHeight)

export const adapt = value => {
  const screenWidth = getPortraitDimensions().width

  return screenWidth < 350 ? value * 0.8 : value
}
