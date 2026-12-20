import { StyleSheet } from 'react-native'

import { modify, Theme } from '../../style'

import { BANNER_PADDING } from './constants'

export const BannerStyle = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
    padding: BANNER_PADDING,
    backgroundColor: Theme.primaryVariant,
  },

  icon: {
    alignSelf: 'center',
  },

  text: {
    flex: 1,
    alignSelf: 'center',
    paddingLeft: BANNER_PADDING,
    fontWeight: 'bold',
    lineHeight: modify(20),
  },
})
