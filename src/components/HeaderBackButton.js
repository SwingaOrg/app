import { HeaderBackButton as RNHeaderBackButton } from '@react-navigation/elements'
import React from 'react'
import { StyleSheet } from 'react-native'

import { Navigation } from '../navigation'
export const HeaderBackButton = ({ onPress, style, ...props }) => {
  const containerStyle = [styles.container, style]

  return (
    <RNHeaderBackButton
      onPress={onPress || Navigation.goBack}
      style={containerStyle}
      displayMode="minimal"
      {...props}
    />
  )
}

const styles = StyleSheet.create({
  container: {
    marginLeft: 0,
  },
  button: {
    //
  },
})
