import React from 'react'
import { StyleSheet, View } from 'react-native'

import { modify } from '../style'
import { onSurface, red } from '../style/colors'

import { Icon } from './Icon'
import { Text } from './Text'
import { ToggleableButton } from './ToggleableButton'

export const CheckBox = ({ error, style, iconLeft, ...props }) => {
  const iconSize = modify(24)
  const Checked = <Icon name="check-box" size={iconSize} color={onSurface} />
  const Unchecked = (
    <Icon name="check-box-outline-blank" size={iconSize} color={onSurface} />
  )
  const hasError = Boolean(error)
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
          <ToggleableButton
            checkedComponent={Checked}
            uncheckedComponent={Unchecked}
            {...props}
          />
        </View>
      </View>
      {hasError && (
        <View style={styles.errorContainer}>
          <Text style={styles.error} numberOfLines={1}>
            {error}
          </Text>
        </View>
      )}
    </View>
  )
}

const labelSize = modify(12)

const styles = StyleSheet.create({
  container: {
    minHeight: 24,
    marginBottom: 8,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
  },
  inputContainer: {
    flexDirection: 'row',
  },
  errorContainer: {
    height: 20,
    paddingLeft: 16,
  },
  error: {
    fontSize: labelSize,
    color: red,
    lineHeight: 14,
  },
})
