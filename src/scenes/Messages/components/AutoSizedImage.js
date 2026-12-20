import React, { useState } from 'react'
import { Image, StyleSheet } from 'react-native'

const AutoSizedImage = ({ onLoad, style, ...props }) => {
  const [dimensions, setDimensions] = useState({
    width: 1,
    height: style?.height ?? 100,
  })

  const onImageLoad = event => {
    const { width, height } = event.nativeEvent.source
    const aspectRatio = width / height
    const calculatedWidth = dimensions.height * aspectRatio
    setDimensions(prev => ({ ...prev, width: calculatedWidth }))
    onLoad?.(event)
  }

  const imageStyle = StyleSheet.flatten([
    style,
    {
      width: dimensions.width,
      height: dimensions.height,
    },
  ])

  return <Image style={imageStyle} onLoad={onImageLoad} {...props} />
}

export default AutoSizedImage
