import React from 'react'
import { StyleSheet, View, Platform } from 'react-native'

import { fonts, modify } from '../style'
import {
  darkGrey,
  white,
  primary,
  transparent,
  secondary,
  clear,
} from '../style/colors'
import { buttonHeight } from '../style/values'
import { android } from '../utils'

import { Icon } from './Icon'
import { Text } from './Text'
import { Touchable } from './Touchable'

/**
 * Styled button responsive to iOS and Android
 * @param {Object} props - Button properties
 * @param {Object} props.icon - Icon properties
 * @param {string} props.alignIcon - Align button left or right
 * @param {boolean} props.disabled - Disable button
 * @param {boolean} props.raised - Override button as raised or not
 * @param {string} props.title - Button title
 * @param {string} props.color - Button background color
 * @param {Object} props.style - Button style
 * @param {function} props.onPress - Function on pressing
 */
export const Button = ({
  alignIcon,
  disabled,
  fullPadding,
  icon,
  onPress,
  raised,
  title,
  style,
  color: colorProp,
  ...props
}) => {
  const theme = selectTheme(props)
  const color = style?.color || theme?.color || white
  const backgroundColor =
    colorProp || style?.backgroundColor || theme?.backgroundColor || primary

  const isDisabled = Boolean(disabled)
  const isClear = backgroundColor === transparent
  const isRaised = !isClear && raised !== false && !isDisabled
  const alignIconRight = alignIcon === 'right'

  const containerStyle = StyleSheet.flatten([
    styles.container,
    style,
    android && isRaised && styles.raised,
  ])

  const contentStyle = StyleSheet.flatten([
    styles.content,
    android && isRaised && styles.raised,
    backgroundColor && { backgroundColor },
    !fullPadding && isClear && styles.clearContent,
    !fullPadding && icon && { paddingHorizontal: 16 },
    isDisabled && styles.disabledContent,
  ])

  const titleStyle = StyleSheet.flatten([
    styles.title,
    theme,
    color && { color },
    isDisabled && styles.disabledTitle,
  ])

  const iconStyle = StyleSheet.flatten([
    {
      marginLeft: alignIconRight ? buttonIconMargin : 0,
      marginRight: alignIconRight ? 0 : buttonIconMargin,
    },
  ])

  const ButtonIcon = icon && (
    <Icon size={buttonIconSize} color={color} style={iconStyle} {...icon} />
  )

  const Content = (
    <View style={contentStyle}>
      {!alignIconRight && ButtonIcon}
      {title && (
        <Text style={titleStyle} numberOfLines={1}>
          {title}
        </Text>
      )}
      {alignIconRight && ButtonIcon}
    </View>
  )

  return isDisabled ? (
    <View style={containerStyle}>{Content}</View>
  ) : (
    <View style={containerStyle}>
      <Touchable onPress={onPress}>{Content}</Touchable>
    </View>
  )
}

const selectTheme = props => {
  if (props.hasOwnProperty('primary')) {
    return {
      color: primary,
      backgroundColor: transparent,
    }
  } else if (props.hasOwnProperty('secondary')) {
    return {
      color: secondary,
      backgroundColor: transparent,
    }
  } else if (props.hasOwnProperty('plain') || props.hasOwnProperty('black')) {
    return {
      color: buttonBlack,
      backgroundColor: transparent,
    }
  } else if (props.hasOwnProperty('white')) {
    return {
      color: white,
      backgroundColor: transparent,
      textShadowOffset: {
        width: 0,
        height: modify(0),
      },
      textShadowRadius: 10,
      textShadowColor: 'rgba(0,0,0,0.5)',
    }
  }

  return null
}

const buttonPadding = modify(24)
const buttonIconSize = modify(18)
const buttonIconMargin = modify(8)
const buttonBlack = '#262626'

const styles = StyleSheet.create({
  container: {
    height: buttonHeight,
    borderRadius: buttonHeight / 2,
    overflow: android ? 'hidden' : 'visible',
    alignSelf: 'center',
  },

  content: {
    flexDirection: 'row',
    height: buttonHeight,
    borderRadius: buttonHeight / 2,
    paddingHorizontal: buttonPadding,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearContent: {
    paddingHorizontal: 16,
  },
  disabledContent: {
    backgroundColor: clear,
  },

  title: {
    ...fonts.button,
  },
  disabledTitle: {
    color: darkGrey,
  },

  raised: Platform.select({
    android: {
      elevation: 4,
    },
    ios: {
      shadowColor: 'rgba(0,0,0,0.4)',
      shadowOffset: {
        height: 1,
        width: 1,
      },
      shadowOpacity: 1,
      shadowRadius: 1,
    },
  }),
})
