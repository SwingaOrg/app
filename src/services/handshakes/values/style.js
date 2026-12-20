import { StyleSheet } from 'react-native'

import { fonts, sizes } from '../../../style'
import { transparent } from '../../../style/colors'

export default StyleSheet.create({
  content: {
    paddingTop: sizes.L,
    paddingHorizontal: sizes.L,
  },
  checkbox: {
    margin: 0,
    padding: 0,
    backgroundColor: transparent,
    borderRadius: 0,
    borderWidth: 0,
  },
  title: {
    ...fonts.h4,
    marginBottom: sizes.S,
    fontWeight: 'bold',
  },
  text: {
    ...fonts.body2,
    marginBottom: sizes.M,
  },
})
