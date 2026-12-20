import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Toast from 'react-native-toast-message'

import { white } from '../style/colors'

const SHORT_DURATION = 2000
// react-native-easy-toast used this distance from the bottom edge.
const BOTTOM_OFFSET = 120

const NoticeToast = ({ text1 }) => (
  <View style={styles.notice}>
    <Text style={styles.text}>{text1}</Text>
  </View>
)

const toastConfig = {
  notice: NoticeToast,
}

const NoticeContainer = () => (
  <Toast
    config={toastConfig}
    position="bottom"
    bottomOffset={BOTTOM_OFFSET}
    visibilityTime={SHORT_DURATION}
    swipeable={false}
  />
)

export default NoticeContainer

const styles = StyleSheet.create({
  notice: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 5,
    maxWidth: '90%',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  text: {
    color: white,
    fontSize: 14,
    textAlign: 'center',
  },
})
