import React, { memo } from 'react'
import { StyleSheet, View } from 'react-native'

import { fonts, sizes } from '../style'
import { textFaded } from '../style/colors'
import { adapt } from '../utils'

import { Text } from './Text'
import { Touchable } from './Touchable'

/**
 * List item component
 * @param {Object} props - Properties
 * @param {Component} [props.item] - Item component
 * @param {number} [props.spacing] - Item component spacing
 * @param {function} [props.onPress] - On item press
 * @param {string} props.title - Item title
 * @param {string} [props.subtitle] - Item subtitle
 * @param {Object} [props.titleStyle] - Title styling
 * @param {Object} [props.subtitleStyle] - Subtitle styling
 * @param {Object} [props.style] - Item styling
 */
export const ListItem = memo(
  ({
    action,
    item,
    onPress,
    spacing,
    style,
    subtitle,
    subtitleStyle,
    title,
    titleStyle,
    note,
    noteStyle,
    ...props
  }) => {
    const itemStyle = StyleSheet.flatten([
      styles.itemContainer,
      spacing && {
        marginRight: spacing,
      },
    ])

    const textContainerStyle = StyleSheet.flatten([
      styles.textContainer,
      action && {
        marginRight: spacing,
      },
    ])

    const Content = (
      <View style={[styles.container, style]} {...props}>
        {item && <View style={itemStyle}>{item}</View>}
        <View style={textContainerStyle}>
          <Text numberOfLines={1} style={[styles.title, titleStyle]}>
            {title}
          </Text>
          {typeof note === 'string' && note.length > 0 && (
            <Text numberOfLines={1} style={[styles.note, noteStyle]}>
              {note}
            </Text>
          )}
          {typeof subtitle === 'string' && subtitle.length > 0 && (
            <Text numberOfLines={1} style={[styles.subtitle, subtitleStyle]}>
              {subtitle}
            </Text>
          )}
        </View>
        {!!action && action}
      </View>
    )

    return typeof onPress === 'function' ? (
      <Touchable onPress={onPress}>{Content}</Touchable>
    ) : (
      Content
    )
  },
  (props, nextProps) => {
    return (
      props.action === nextProps.action &&
      props.item === nextProps.item &&
      props.subtitle === nextProps.subtitle &&
      props.subtitleStyle === nextProps.subtitleStyle &&
      props.title === nextProps.title &&
      props.note === nextProps.note &&
      props.noteStyle === nextProps.noteStyle
    )
  },
)

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: adapt(56),
  },
  itemContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: sizes.S,
  },
  textContainer: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
  },
  title: {
    ...fonts.body2,
    fontWeight: 'bold',
  },
  subtitle: {
    ...fonts.body2,
    fontStyle: 'italic',
    color: textFaded,
    marginTop: adapt(2),
  },
  note: {
    ...fonts.body2,
    color: '#00484F',
    marginTop: adapt(2),
  },
})
