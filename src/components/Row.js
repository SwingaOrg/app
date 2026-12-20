import React from 'react'
import { StyleSheet, View } from 'react-native'

/**
 * Fits child components into an evenly spaced row
 * @param {Object} props - Component properties
 * @param {number} props.spacing - Item spacing
 */
export const Row = ({ children, spacing, style }) => {
  const itemSpacing = spacing || 8

  return (
    <View style={[styles.container, style]}>
      {children.map((child, index) => {
        const itemFlex = child.props?.flex || child.props?.style?.flex || 1
        const itemStyle = StyleSheet.flatten([
          styles.item,
          {
            flex: itemFlex,
            marginRight: index < children.length - 1 ? itemSpacing : 0,
          },
        ])

        return <RowItem item={child} style={itemStyle} key={index.toString()} />
      })}
    </View>
  )
}

const RowItem = ({ item, style }) => {
  return <View style={style}>{item}</View>
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },
  item: {
    flexDirection: 'row',
  },
})
