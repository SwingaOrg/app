import RNHtml from '@native-html/render'
import React, { memo } from 'react'

import { sizes } from '../style'
import { adapt } from '../utils'

const Component = ({ html, tagsStyles, ...props }) => {
  return (
    <RNHtml
      {...(html && {
        source: { html },
      })}
      tagsStyles={reduceStyles(tagsStyles)}
      {...props}
    />
  )
}

const Html = memo(
  Component,
  (props, nextProps) =>
    props.html === nextProps.html &&
    props.source === nextProps.source &&
    props.tagsStyles === nextProps.tagsStyles,
)

const defaultTagStyles = {
  body: {
    //
  },
  p: {
    fontSize: adapt(14),
    marginTop: sizes.S,
    marginBottom: sizes.XS,
  },
  b: {
    fontSize: adapt(14),
  },
  a: {
    textDecorationLine: 'none',
  },
}

const reduceStyles = (styles = {}) =>
  Object.entries(defaultTagStyles).reduce(
    (result, [key, value]) => ({
      ...result,
      [key]: {
        ...value,
        ...result[key],
      },
    }),
    styles,
  )

export default Html
