import React from 'react'
import { StyleSheet } from 'react-native'

import { transparent } from '../style/colors'

import { Button } from './Button'

export const HeaderButton = ({ color, style, ...props }) => {
  const buttonStyle = StyleSheet.flatten([
    styles.button,
    props.hasOwnProperty('left') && {
      position: 'absolute',
      left: -8,
    },
    props.hasOwnProperty('right') && {
      position: 'absolute',
      right: -8,
    },
    style,
  ])

  return <Button style={buttonStyle} {...props} />
}

const styles = StyleSheet.create({
  button: {
    marginHorizontal: 0,
    backgroundColor: transparent,
  },
})
