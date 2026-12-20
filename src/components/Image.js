import React, { memo } from 'react'
import { Image as RNImage } from 'react-native'

import { Api } from '../services/api'

export const Image = memo(
  ({ source, ...props }) => {
    const imageSource =
      typeof source === 'string' && source.substring(0, 4) === 'http'
        ? {
            uri: source,
          }
        : source

    const patchedSource =
      imageSource && typeof imageSource === 'object'
        ? {
            cache: 'force-cache',
            ...imageSource,
            uri: imageSource.uri.includes('localhost')
              ? imageSource.uri.replace('localhost', Api.getHost())
              : imageSource.uri.includes('http:/')
                ? imageSource.uri.replace('http:/', 'https:/')
                : imageSource.uri,
          }
        : imageSource

    return <RNImage source={patchedSource} {...props} />
  },
  (props, nextProps) => {
    return props.source?.uri
      ? props.source?.uri === nextProps.source?.uri
      : props.source === nextProps.rouce
  },
)
