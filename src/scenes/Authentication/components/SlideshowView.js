import React from 'react'
import { StyleSheet, View } from 'react-native'

import { Text } from '../../../components'
import { modify, fonts } from '../../../style'
import { white } from '../../../style/colors'
import { safeAreaTop, screenPaddingHorizontal } from '../../../style/values'

const SlideshowView = ({ slideTitle, slideText }) => {
  return (
    <View style={styles.container}>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>{slideTitle}</Text>
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.text}>{slideText}</Text>
      </View>
    </View>
  )
}

export default SlideshowView

const topSpace = modify(275) + safeAreaTop
const titleHeight = modify(80)
const textHeight = modify(72)

export const slideshowViewHeight = topSpace + titleHeight + textHeight

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingTop: topSpace,
  },
  titleContainer: {
    height: titleHeight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: screenPaddingHorizontal,
  },
  textContainer: {
    height: textHeight,
    alignItems: 'center',
    paddingHorizontal: screenPaddingHorizontal,
  },
  title: {
    ...fonts.h1,
    color: white,
    fontSize: modify(32),
    textAlign: 'center',
    width: modify(256),
    textShadowOffset: {
      width: 0,
      height: modify(2),
    },
    textShadowRadius: 10,
    textShadowColor: 'rgba(0,0,0,0.5)',
  },
  text: {
    ...fonts.body1,
    color: white,
    fontSize: modify(18),
    textAlign: 'center',
    textShadowOffset: {
      width: 0,
      height: modify(2),
    },
    textShadowRadius: 10,
    textShadowColor: 'rgba(0,0,0,0.5)',
  },
  shadow: {
    color: 'rgba(0,0,0,0.5)',
    position: 'absolute',
    paddingTop: modify(1.5),
    paddingLeft: modify(1.5),
  },
})
