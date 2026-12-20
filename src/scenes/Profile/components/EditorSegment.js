import React from 'react'
import { StyleSheet, View } from 'react-native'

import { Text } from '../../../components'
import { fonts, sizes } from '../../../style'

const EditorSegment = ({ children, title, style }) => {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.content}>{children}</View>
    </View>
  )
}

export default EditorSegment

const styles = StyleSheet.create({
  container: {
    paddingVertical: sizes.L,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  content: {
    //
  },
  title: {
    ...fonts.h2,
    marginBottom: sizes.L,
  },
})
