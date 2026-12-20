import React, { memo } from 'react'
import { Image, StyleSheet, View } from 'react-native'

import { darkGrey } from '../../../style/colors'
import { portraitHeight } from '../../../style/values'
import { adapt, getWindowDimensions, iOS } from '../../../utils'

export const mapWidth = getWindowDimensions().width
export const mapHeight = adapt(208 + (iOS ? portraitHeight / 2 : 0))

export default memo(
  ({ uri }) => {
    uri && console.tron.log('New source', { uri })

    return (
      <View style={styles.container}>
        {uri?.length > 0 && (
          <Image source={{ uri, cache: 'force-cache' }} style={styles.image} />
        )}
      </View>
    )
  },
  (props, nextProps) => {
    return props.uri === nextProps.uri
  },
)

const styles = StyleSheet.create({
  container: {
    width: mapWidth,
    height: mapHeight,
    backgroundColor: darkGrey,
  },
  image: {
    width: mapWidth,
    height: mapHeight,
  },
})
