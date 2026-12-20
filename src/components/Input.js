import React, { forwardRef, useState, useEffect } from 'react'
import { Animated, Easing, StyleSheet, TextInput, View } from 'react-native'

import { modify } from '../style'
import {
  red,
  surface,
  blackLightEmphasis,
  blackMediumEmphasis,
  onSurface,
} from '../style/colors'
import { android } from '../utils'

import { Icon } from './Icon'
import { Text } from './Text'
import { Touchable } from './Touchable'

/**
 * Material textfield component
 * @param {Object} props - Component properties
 * @param {Component} props.iconLeft - Left icon component
 * @param {Component} props.iconRight - Right icon alignment
 */
export const Input = forwardRef((props, ref) => {
  const {
    editable,
    error,
    iconLeft,
    iconRight,
    onBlur,
    onFocus,
    onPress,
    placeholder: label,
    style,
    value,
    ...input
  } = props

  const [animation] = useState(new Animated.Value(value.length > 0 ? 1 : 0))
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (value.length > 0 && !focused) {
      animation.setValue(1)
    }
  }, [animation, focused, value])

  const hasError = Boolean(error)
  const hasDropdown = typeof onPress === 'function'
  const isEditable = typeof editable === 'boolean' ? editable : !hasDropdown

  const animate = action => {
    if (value.length > 0) {
      return
    }

    Animated.timing(animation, {
      duration: 150,
      easing: Easing.ease,
      toValue: action === 'focus' ? 1 : 0,
      useNativeDriver: false,
    }).start()
  }

  const handleFocus = () => {
    setFocused(true)
    animate('focus')
    if (typeof onFocus === 'function') {
      onFocus()
    }
  }

  const handleBlur = () => {
    setFocused(false)
    animate('blur')
    if (typeof onBlur === 'function') {
      onBlur()
    }
  }

  const size = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [inputSize, labelSize],
  })
  const position = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [android ? 16 : 18, 8],
  })

  const labelStyle = StyleSheet.flatten([
    styles.label,
    {
      top: position,
      fontSize: size,
      color: hasError ? red : blackLightEmphasis,
    },
  ])

  const contentStyle = StyleSheet.flatten([
    styles.content,
    hasError && {
      borderBottomColor: red,
    },
  ])

  return (
    <View style={[styles.container, style]}>
      <View style={contentStyle}>
        {iconLeft}
        <View style={styles.inputContainer}>
          <Animated.Text style={labelStyle} numberOfLines={1}>
            {label}
          </Animated.Text>
          <TextInput
            ref={ref}
            editable={isEditable}
            value={value}
            onFocus={handleFocus}
            onBlur={handleBlur}
            blurOnSubmit={false}
            allowFontScaling={false}
            style={styles.input}
            {...input}
          />
        </View>
        {iconRight}
        {hasDropdown && (
          <View style={styles.dropdownContainer}>
            <Touchable onPress={onPress} style={styles.dropdownTouchable}>
              <View style={styles.dropdown}>
                <Icon name={'arrow-drop-down'} color={onSurface} size={32} />
              </View>
            </Touchable>
          </View>
        )}
      </View>
      <View style={styles.errorContainer}>
        {hasError && (
          <Text style={styles.error} numberOfLines={1}>
            {error}
          </Text>
        )}
      </View>
    </View>
  )
})

const labelSize = modify(12)
const inputSize = modify(17)

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 8,
  },
  content: {
    height: 20 + 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.25)',
    backgroundColor: surface,
  },
  inputContainer: {
    flex: 1,
    height: 20 + 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
  },
  label: {
    position: 'absolute',
    width: '100%',
    fontSize: labelSize,
    color: blackLightEmphasis,
    marginHorizontal: 16,
  },
  input: {
    flex: 1,
    padding: 0,
    fontSize: inputSize,
    color: blackMediumEmphasis,
    alignSelf: 'flex-end',
    marginBottom: android ? 4 : 8,
  },
  errorContainer: {
    height: 20,
    paddingLeft: 16,
    justifyContent: 'flex-end',
  },
  error: {
    fontSize: labelSize,
    color: red,
    lineHeight: 14,
  },
  iconLeft: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
    marginRight: 8,
  },
  iconRight: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
    marginLeft: 8,
  },
  dropdownContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  dropdownTouchable: {
    flex: 1,
  },
  dropdown: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 8,
  },
})
