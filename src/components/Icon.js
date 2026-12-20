import MaterialIcon from '@react-native-vector-icons/material-icons'
import React from 'react'
import { Image, StyleSheet } from 'react-native'

import { darkGrey } from '../style/colors'
import { adapt } from '../utils'

import { Touchable } from './Touchable'

/**
 * Renders a material icon
 * @param {Object} props - Component properties
 * @param {Object} props.style - Icon style
 * @param {number} props.size - Icon size
 * @param {string} props.color - Icon color
 * @param {string} props.name - Icon name
 * @param {string} props.source - Icon image source
 * @param {function} props.onPress - On pressing icon
 */
export const Icon = ({
  color,
  disabled,
  name,
  size,
  source,
  style,
  onPress,
  ...props
}) => {
  const iconSize = adapt(size || 24)
  const iconColor = color || darkGrey
  const Content = source ? (
    <Image
      style={[
        styles.image,
        { width: iconSize, height: iconSize, tintColor: iconColor },
        style,
      ]}
      source={source}
      {...props}
    />
  ) : (
    <MaterialIcon
      style={[styles.icon, style]}
      name={name}
      size={iconSize}
      color={iconColor}
      {...props}
    />
  )

  return typeof onPress === 'function' ? (
    <Touchable disabled={disabled} onPress={onPress}>
      {Content}
    </Touchable>
  ) : (
    Content
  )
}

const styles = StyleSheet.create({
  icon: {
    //
  },
  image: {
    resizeMode: 'contain',
  },
})
