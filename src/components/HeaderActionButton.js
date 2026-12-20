import React from 'react'
import { StyleSheet } from 'react-native'

import { modify } from '../style'
import { transparent, onSurface } from '../style/colors'

import { ActionButton } from './ActionButton'

const HEADER_BUTTON_SIZE = modify(40)
const HEADER_BUTTON_BACKGROUND_COLOR = transparent
const HEADER_BUTTON_FOREGROUND_COLOR = onSurface

export const HeaderActionButton = ({
  containerStyle,
  icon,
  image,
  onPress,
  ...props
}) => {
  const iconProps = {
    color: HEADER_BUTTON_FOREGROUND_COLOR,
    ...icon,
  }

  return (
    <ActionButton
      icon={iconProps}
      image={image}
      size={HEADER_BUTTON_SIZE}
      color={HEADER_BUTTON_BACKGROUND_COLOR}
      onPress={onPress}
      containerStyle={[styles.container, containerStyle]}
      {...props}
    />
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    right: undefined,
    bottom: undefined,
    margin: 0,
  },
})
