import React, { Component } from 'react'
import { Image } from 'react-native'

import { Images } from '../../resources'
import { modify } from '../../style'

export class Logo extends Component {
  constructor(props) {
    super(props)
  }

  render() {
    const imageSize = this.props.size == null ? modify(256) : this.props.size

    // Get default container style
    const imageStyle = {
      width: imageSize,
      height: imageSize,
    }

    return (
      <Image
        style={imageStyle}
        source={imageSize > 128 ? Images.logoLaunch : Images.logoLaunchSmall}
      />
    )
  }
}
