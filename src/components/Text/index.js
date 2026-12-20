import React, { Component } from 'react'
import { StyleSheet, Text as RNText } from 'react-native'

import { fonts, Theme } from '../../style'

export class Text extends Component {
  constructor(props) {
    super(props)
  }

  hasProp = prop => this.props.hasOwnProperty(prop)

  getFontFromProps = () => {
    if (this.hasProp('h1')) {
      return fonts.h1
    } else if (this.hasProp('h2')) {
      return fonts.h2
    } else if (this.hasProp('h3')) {
      return fonts.h3
    } else if (this.hasProp('h4')) {
      return fonts.h4
    } else if (this.hasProp('h5')) {
      return fonts.h5
    } else if (this.hasProp('body1') || this.hasProp('body')) {
      return fonts.body1
    } else if (this.hasProp('body2')) {
      return fonts.body2
    } else if (this.hasProp('caption')) {
      return fonts.caption
    } else if (this.hasProp('subtitle1') || this.hasProp('subtitle')) {
      return fonts.subtitle1
    } else if (this.hasProp('label')) {
      return fonts.label
    }

    return null
  }

  getColorFromProps = () => {
    if (this.hasProp('primary')) {
      return Theme.primary
    } else if (this.hasProp('secondary')) {
      return Theme.secondary
    } else if (this.hasProp('plain')) {
      return Theme.onSurface
    }

    return null
  }

  getTransformFromProps = () => {
    if (this.hasProp('uppercase')) {
      return 'uppercase'
    } else if (this.hasProp('lowercase')) {
      return 'lowercase'
    } else if (this.hasProp('capitalize')) {
      return 'capitalize'
    }

    return null
  }

  render() {
    // Deconstruct and assemble properties
    const { style, ...otherProps } = this.props
    const { color } = style || {}

    const defaultTextStyle = fonts.body1
    const fontPropStyle = this.getFontFromProps()
    const colorValue = this.getColorFromProps() || color
    const colorStyle = colorValue ? { color: colorValue } : null
    const transformValue = this.getTransformFromProps()
    const transformStyle = transformValue
      ? { textTransform: transformValue }
      : null

    const textStyle = StyleSheet.flatten([
      defaultTextStyle,
      fontPropStyle,
      style,
      colorStyle,
      transformStyle,
    ])
    return <RNText allowFontScaling={false} style={textStyle} {...otherProps} />
  }
}
