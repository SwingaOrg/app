import React from 'react'
import {
  Image,
  StyleSheet,
  View,
  TouchableOpacity,
  Platform,
} from 'react-native'

import { modify } from '../style'
import { white, transparent, primary } from '../style/colors'
import { android, iOS } from '../utils'

import { Icon } from './Icon'

const ACTION_BUTTON_SIZE = modify(56)
const ACTION_BUTTON_SMALL_SIZE = modify(40)
const ACTION_BUTTON_ICON_SIZE = modify(24)
const ACTION_BUTTON_BACKGROUND_COLOR = primary
const ACTION_BUTTON_FOREGROUND_COLOR = white

export const ActionButton = ({
  color,
  image,
  icon: iconProps,
  iconStyle,
  onPress,
  size: sizeProp,
  ...props
}) => {
  const size =
    sizeProp ||
    (props.hasOwnProperty('small') && props.small !== false
      ? ACTION_BUTTON_SMALL_SIZE
      : ACTION_BUTTON_SIZE)
  const isTransparent = color === transparent
  const isRaised = !isTransparent

  const bgColorStyle = {
    backgroundColor: color || ACTION_BUTTON_BACKGROUND_COLOR,
  }

  const sizeStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  }

  const containerStyle = StyleSheet.flatten([
    sizeStyle,
    styles.container,
    props.containerStyle,
    android && isRaised ? styles.raised : null,
  ])
  const contentStyle = StyleSheet.flatten([
    sizeStyle,
    styles.content,
    bgColorStyle,
    props.style,
    iOS && isRaised ? styles.raised : null,
  ])

  const ButtonImage = image && (
    <Image source={image} style={[styles.image, iconStyle]} />
  )

  const ButtonIcon = iconProps && !image && (
    <Icon
      size={ACTION_BUTTON_ICON_SIZE}
      color={ACTION_BUTTON_FOREGROUND_COLOR}
      containerStyle={[styles.icon, iconStyle]}
      {...iconProps}
    />
  )

  const Content = <View style={contentStyle}>{ButtonImage || ButtonIcon}</View>

  return (
    <View style={containerStyle}>
      {android ? (
        <TouchableOpacity onPress={onPress}>{Content}</TouchableOpacity>
      ) : (
        <TouchableOpacity onPress={onPress}>{Content}</TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    overflow: 'hidden',
    margin: 8,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  raised: Platform.select({
    android: {
      elevation: 8,
    },
    ios: {
      shadowColor: 'rgba(0,0,0,0.4)',
      shadowOffset: { height: 2, width: 2 },
      shadowOpacity: 1,
      shadowRadius: 2,
    },
  }),
  icon: {
    width: ACTION_BUTTON_ICON_SIZE,
    height: ACTION_BUTTON_ICON_SIZE,
  },
  image: {
    width: ACTION_BUTTON_ICON_SIZE,
    height: ACTION_BUTTON_ICON_SIZE,
    resizeMode: 'contain',
  },
})
