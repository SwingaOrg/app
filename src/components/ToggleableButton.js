import React, { memo } from 'react'
import { StyleSheet, TouchableOpacity, View } from 'react-native'

import { fonts, sizes } from '../style'

import { Text } from './Text'

export const ToggleableButton = memo(
  ({
    checked,
    checkedComponent,
    uncheckedComponent,
    labelComponent,
    title,
    titleGap,
    alignTitle,
    onPress,
    style,
    textStyle: textStyleProp,
  }) => {
    const isChecked = checked === true
    const handleOnPress = typeof onPress === 'function' ? onPress : () => {}
    const alignTitleLeft = alignTitle === 'left'

    const titleMargin = typeof titleGap === 'number' ? titleGap : sizes.S
    const titleMarginStyle = {
      marginLeft: !alignTitleLeft ? titleMargin : 0,
      marginRight: alignTitleLeft ? 0 : titleMargin,
    }
    const textStyle = StyleSheet.flatten([
      styles.text,
      titleMarginStyle,
      textStyleProp,
    ])
    const containerStyle = StyleSheet.flatten([styles.container, style])

    const Icon = isChecked ? checkedComponent : uncheckedComponent
    const Title = !labelComponent ? (
      <Text style={textStyle}>{title || ''}</Text>
    ) : (
      labelComponent
    )

    return (
      <TouchableOpacity onPress={handleOnPress} style={containerStyle}>
        <View style={containerStyle}>
          {alignTitleLeft && Title}
          {Icon}
          {!alignTitleLeft && Title}
        </View>
      </TouchableOpacity>
    )
  },
  (prevProps, nextProps) => {
    return updateProps.every(prop => prevProps[prop] === nextProps[prop])
  },
)

const updateProps = ['checked', 'onPress', 'style']

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    //
  },
  text: {
    flex: 1,
    ...fonts.body2,
  },
})
