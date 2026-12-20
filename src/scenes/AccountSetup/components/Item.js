import React, { memo } from 'react'
import { StyleSheet, View } from 'react-native'

import { Image, Icon, Text, Touchable } from '../../../components'
import { Colors, fonts, modify } from '../../../style'
import { primary } from '../../../style/colors'

export const Item = memo(
  ({
    imageStyle,
    imageResizeMode,
    images,
    imageUrl,
    onPress,
    selected,
    selectedStyle,
    style,
    title,
  }) => {
    const isSelected = Boolean(selected)

    const contentStyle = StyleSheet.flatten([
      styles.content,
      {
        backgroundColor: isSelected ? primary : '#e5e5e5',
      },
    ])

    const imageSelect = images?.default?.url || images?.url || imageUrl

    return (
      <View style={[styles.container, style]}>
        <View style={styles.touchableContainer}>
          <Touchable onPress={onPress}>
            <View style={contentStyle}>
              {imageUrl && (
                <Image
                  source={imageSelect}
                  resizeMode={imageResizeMode || 'cover'}
                  style={[styles.image, imageStyle]}
                />
              )}
              {isSelected && (
                <View style={[styles.iconContainer, selectedStyle]}>
                  <Icon name={'done'} size={modify(64)} color={Colors.white} />
                </View>
              )}
            </View>
          </Touchable>
        </View>
        <Text style={styles.title}>{title}</Text>
      </View>
    )
  },
  (prevProps, nextProps) => {
    return (
      prevProps.selected === nextProps.selected && prevProps.id === nextProps.id
    )
  },
)

const defaultWidth = modify(90)
const defaultHeight = modify(140)

const styles = StyleSheet.create({
  container: {
    width: defaultWidth,
    height: defaultHeight,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  itemButton: {
    height: defaultWidth,
    width: defaultWidth,
    borderRadius: defaultWidth / 2,
  },
  touchableContainer: {
    overflow: 'hidden',
    height: defaultWidth,
    width: defaultWidth,
    borderRadius: defaultWidth / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    height: defaultWidth,
    width: defaultWidth,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#888',
  },
  image: {
    width: defaultWidth,
    height: defaultWidth,
  },
  iconContainer: {
    width: defaultWidth,
    height: defaultWidth,
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  title: {
    ...fonts.body2,
    marginTop: 4,
    textAlign: 'center',
  },
})

export const ItemStyle = styles
