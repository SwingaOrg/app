import React, { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { white, darkGrey } from '../style/colors'
import { adapt } from '../utils'

import { Image } from './Image'
import { Text } from './Text'
import { Touchable } from './Touchable'

export const defaultSize = adapt(40)
export const fontScale = 0.5

/**
 * User avatar component
 * @param {Object} props - Component properties
 * @param {string} props.initials - Initials to be displayed if no image
 * @param {string} [props.imageSource] - Avatar image
 * @param {number=40} props.size - Avatar size
 * @param {function} [props.onPress] - Function called on press
 * @param {Object} [props.textStyle] - Initials text style
 * @param {Object} [props.style] - Avatar styling
 */
export const Avatar = ({
  initials,
  imageSource,
  size,
  style,
  onPress,
  textStyle: textStyleProp,
}) => {
  const [hasError, setError] = useState(false)

  const validSource = !hasError && imageSource

  const sizeProps = size && {
    width: size,
    height: size,
    borderRadius: size / 2,
  }
  const textSizeProps = size && {
    fontSize: size * fontScale,
  }

  const containerStyle = StyleSheet.flatten([
    styles.container,
    sizeProps,
    style,
  ])
  const textStyle = StyleSheet.flatten([
    styles.text,
    textSizeProps,
    textStyleProp,
  ])

  const Content = (
    <View style={styles.content}>
      {validSource && (
        <Image
          style={styles.image}
          source={validSource}
          onError={() => setError(true)}
          onLoadEnd={() => setError(false)}
        />
      )}
      {!validSource && initials && (
        <View style={styles.textContainer}>
          <Text style={textStyle} numberOfLines={1}>
            {initials}
          </Text>
        </View>
      )}
    </View>
  )

  return (
    <View style={containerStyle}>
      {typeof onPress === 'function' ? (
        <Touchable onPress={onPress} style={styles.touchable}>
          {Content}
        </Touchable>
      ) : (
        Content
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: defaultSize,
    height: defaultSize,
    borderRadius: defaultSize / 2,
    overflow: 'hidden',
    backgroundColor: darkGrey,
  },
  content: {
    flex: 1,
  },
  touchable: {
    flex: 1,
  },
  image: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  textContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: defaultSize * fontScale,
    textTransform: 'uppercase',
    textAlign: 'center',
    textAlignVertical: 'center',
    color: white,
  },
})
