import React, { cloneElement, forwardRef, useEffect, useState } from 'react'
import { Animated, StyleSheet, View } from 'react-native'

import { sizes } from '../style'

export const GridList = forwardRef(
  ({ data, renderItem, rowStyle, style, ...props }, ref) => {
    const [rows, setRows] = useState([])

    useEffect(() => {
      setRows(mapData([...data]))
    }, [data])

    const mapData = (data, itemsPerRow = 3) => {
      if (!Array.isArray(data)) {
        return []
      }

      const rows = []
      while (data.length > 0) {
        const row = data.splice(0, Math.min(data.length, itemsPerRow))
        rows.push(row)
      }

      return rows
    }

    const renderRow = row => {
      if (!Array.isArray(row)) {
        return null
      }

      return (
        <View style={[styles.row, rowStyle]}>
          {row.map((item, index) => {
            const { props, ...element } = renderItem({ item })
            const { children, ...itemProps } = props

            const keyProps = {
              key: props.hasOwnProperty('key') ? props.key : index.toString(),
              ...itemProps,
            }

            return cloneElement(element, keyProps, children)
          })}
        </View>
      )
    }

    return (
      <Animated.FlatList
        ref={ref}
        data={rows}
        renderItem={({ item }) => renderRow(item)}
        keyExtractor={(item, index) => index.toString()}
        style={[styles.container, style]}
        {...props}
      />
    )
  },
)

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: sizes.S,
  },
})
