import React from 'react'
import { StyleSheet, View } from 'react-native'

import { Text } from '../../../components'
import { fonts, sizes } from '../../../style'
import { secondary } from '../../../style/colors'
import { adapt } from '../../../utils'

const TitleNotification = ({ title, unread, style, ...props }) => {
  return (
    <View style={[styles.container, style]} {...props}>
      <Text style={styles.title}>{title}</Text>
      {!!unread && <View style={styles.unread} />}
    </View>
  )
}

const badgeSize = adapt(16)

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: sizes.XS,
  },
  title: {
    flex: 1,
    ...fonts.h4,
  },
  unread: {
    marginTop: adapt(3),
    marginLeft: adapt(8),
    width: badgeSize,
    height: badgeSize,
    borderRadius: badgeSize / 2,
    backgroundColor: secondary,
  },
})

export default TitleNotification
