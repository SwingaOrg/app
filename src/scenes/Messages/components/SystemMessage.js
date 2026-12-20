import React, { memo } from 'react'
import { StyleSheet, View } from 'react-native'

import { Date, Text } from '../../../components'
import { fonts, sizes } from '../../../style'
import { primary } from '../../../style/colors'
import { adapt } from '../../../utils'

export default memo(
  ({ body, date, style }) => {
    return (
      <View style={[styles.container, style]}>
        <View style={styles.messageContainer}>
          <View style={styles.messageBox}>
            <Text style={styles.message}>{body}</Text>
          </View>
          <Date date={date} align={'center'} />
        </View>
      </View>
    )
  },
  (props, nextProps) => {
    return (
      props.id === nextProps.id &&
      props.updatedAt === nextProps.updatedAt &&
      props.correspondent?.blocked === nextProps.correspondent?.blocked &&
      props.unreadInConversation === nextProps.unreadInConversation
    )
  },
)

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  messageContainer: {
    marginHorizontal: adapt(64),
    minWidth: adapt(300),
  },
  messageBox: {
    paddingVertical: adapt(12),
    backgroundColor: primary,
    borderRadius: adapt(4),

    paddingHorizontal: sizes.M,
    minWidth: adapt(sizes.M * 3),
    alignItems: 'center',
  },
  message: {
    ...fonts.body1,
    textAlign: 'center',
    fontStyle: 'italic',
  },
})
