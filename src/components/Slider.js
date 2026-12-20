import RNSlider from '@react-native-community/slider'
import React from 'react'
import { StyleSheet } from 'react-native'

import { primary, primaryVariant, white } from '../style/colors'
import { android } from '../utils'

const Slider = ({ style, ...props }) => {
  return (
    <RNSlider
      maximumTrackTintColor={'#888'}
      minimumTrackTintColor={primary}
      style={[styles.container, style]}
      thumbTintColor={android ? primaryVariant : white}
      {...props}
    />
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 40,
  },
})

export default Slider
