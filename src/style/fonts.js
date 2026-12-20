import { StyleSheet } from 'react-native'

import { adapt, android } from '../utils'

import {
  secondaryDark,
  blackHighEmphasis,
  blackMediumEmphasis,
  blackLightEmphasis,
} from './colors'

const androidFonts = StyleSheet.create({
  h1: {
    fontFamily: 'Raleway-ExtraBold',
    fontSize: adapt(27),
    color: secondaryDark,
  },
  h2: {
    fontFamily: 'Raleway-Bold',
    fontSize: adapt(21),
    color: secondaryDark,
  },
  h3: {
    fontFamily: 'Roboto-Regular',
    fontSize: adapt(19),
    color: blackHighEmphasis,
  },
  h4: {
    fontFamily: 'Roboto-Medium',
    fontSize: adapt(19),
    color: blackHighEmphasis,
  },
  h5: {
    fontSize: adapt(17),
    fontFamily: 'Roboto-Bold',
    fontWeight: '500',
    color: blackHighEmphasis,
  },
  subtitle1: {
    fontFamily: 'Roboto-Medium',
    fontSize: adapt(16),
    color: blackHighEmphasis,
  },
  body1: {
    fontFamily: 'Roboto-Regular',
    fontSize: adapt(17),
    color: blackHighEmphasis,
  },
  body2: {
    fontFamily: 'Roboto-Regular',
    fontSize: adapt(14),
    color: blackHighEmphasis,
  },
  button: {
    fontFamily: 'Roboto-Medium',
    fontSize: adapt(16),
    lineHeight: adapt(20),
  },
  textField: {
    fontFamily: 'Roboto-Regular',
    fontSize: adapt(16),
    color: blackMediumEmphasis,
  },
  label: {
    fontFamily: 'Roboto-Regular',
    fontSize: adapt(16),
    color: blackLightEmphasis,
  },
  caption: {
    fontFamily: 'Roboto-Regular',
    fontSize: adapt(12),
    color: blackMediumEmphasis,
  },
})

const iOSFonts = StyleSheet.create({
  h1: {
    fontFamily: 'Raleway-ExtraBold',
    fontSize: adapt(27),
    color: secondaryDark,
  },
  h2: {
    fontFamily: 'Raleway-Bold',
    fontSize: adapt(21),
    color: secondaryDark,
  },
  h3: {
    fontSize: adapt(19),
    fontWeight: '400',
    color: blackHighEmphasis,
  },
  h4: {
    fontSize: adapt(19),
    fontWeight: '500',
    color: blackHighEmphasis,
  },
  h5: {
    fontSize: adapt(17),
    fontWeight: 'bold',
    color: blackHighEmphasis,
  },
  subtitle1: {
    fontSize: adapt(16),
    fontWeight: '500',
    color: blackHighEmphasis,
  },
  body1: {
    fontSize: adapt(17),
    fontWeight: '400',
    color: blackHighEmphasis,
  },
  body2: {
    fontSize: adapt(14),
    fontWeight: '400',
    color: blackHighEmphasis,
  },
  button: {
    fontSize: adapt(17),
    fontWeight: '500',
  },
  textField: {
    fontSize: adapt(16),
    fontWeight: '400',
    color: blackMediumEmphasis,
  },
  label: {
    fontSize: adapt(16),
    fontWeight: '400',
    color: blackLightEmphasis,
  },
  caption: {
    fontSize: adapt(12),
    fontWeight: '400',
    color: blackMediumEmphasis,
  },
})

export const fonts = android ? androidFonts : iOSFonts
