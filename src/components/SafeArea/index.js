import React from 'react'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Colors, Theme } from '../../style'

export function SafeAreaTop({ border, clear, style }) {
  const insets = useSafeAreaInsets()

  const containerStyle = StyleSheet.flatten([
    {
      backgroundColor: Theme.surface,
      height: insets.top,
    },
    clear && { backgroundColor: Colors.transparent },
    border && { borderColor: 'rgba(0,0,0,0.1)', borderBottomWidth: 1 },
    style,
  ])

  return <View style={containerStyle} />
}

export function SafeAreaBottom({ clear, border, style }) {
  const insets = useSafeAreaInsets()

  const containerStyle = StyleSheet.flatten([
    {
      backgroundColor: Theme.surface,
      height: insets.bottom,
    },
    clear && { backgroundColor: Colors.transparent },
    border && { borderColor: 'rgba(0,0,0,0.1)', borderTopWidth: 1 },
    style,
  ])

  return <View style={containerStyle} />
}
