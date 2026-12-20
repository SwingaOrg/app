import React, { Component } from 'react'
import { View } from 'react-native'

import { Icon } from '../Icon'
import { Text } from '../Text'

import { BANNER_ICON_SIZE } from './constants'
import { BannerStyle as styles } from './style'

export class Banner extends Component {
  render() {
    const containerStyle = [
      styles.container,
      this.props.containerStyle,
      this.props.style,
    ]
    const textStyle = [styles.text, this.props.textStyle]

    return (
      <View style={containerStyle}>
        <Icon
          name="error-outline"
          size={BANNER_ICON_SIZE}
          containerStyle={styles.icon}
        />
        <Text body2 style={textStyle}>
          {this.props.children}
        </Text>
      </View>
    )
  }
}
