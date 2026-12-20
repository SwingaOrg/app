import React from 'react'
import { StyleSheet, View } from 'react-native'

const Separator = ({ style }) => {
  return <View style={[styles.container, style]} />
}

export default Separator

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 1,
    backgroundColor: '#ECECEC',
  },
})
