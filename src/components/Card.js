import React from 'react'
import { Platform, StyleSheet, View } from 'react-native'

import { surface } from '../style/colors'
import { cardPaddingHorizontal, cardPaddingVertical } from '../style/values'

import { Touchable } from './Touchable'

export const Card = ({ children, onPress, style, ...props }) => {
  const Content = (
    <View style={[styles.container, styles.raised, style]} {...props}>
      {children}
    </View>
  )

  return typeof onPress === 'function' ? (
    <Touchable onPress={onPress}>{Content}</Touchable>
  ) : (
    Content
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: cardPaddingHorizontal,
    paddingVertical: cardPaddingVertical,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
    backgroundColor: surface,
  },
  raised: Platform.select({
    android: {
      elevation: 2,
    },
    ios: {
      shadowColor: 'rgba(0,0,0,0.4)',
      shadowOffset: { height: 0.5, width: 0.5 },
      shadowOpacity: 1,
      shadowRadius: 1,
    },
  }),
})

export const CardStyle = styles
