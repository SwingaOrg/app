import React, { memo } from 'react'
import { StyleSheet, View } from 'react-native'

import { Date, Text } from '../../../components'
import { fonts, sizes } from '../../../style'
import { primaryVariant } from '../../../style/colors'
import { adapt } from '../../../utils'

export default memo(
  ({ body, date, style }) => {
    return (
      <View style={[styles.container, style]}>
        <View style={styles.messageContainer}>
          <View style={styles.messageBox}>
            <Text style={styles.message}>{body}</Text>
          </View>
        </View>
        <Date date={date} align={'left'} />
      </View>
    )
  },
  (props, nextProps) => {
    return props.id === nextProps.id && props.updatedAt === nextProps.updatedAt
  },
)

const styles = StyleSheet.create({
  container: {},
  messageContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginRight: adapt(64),
  },
  messageBox: {
    paddingHorizontal: sizes.M,
    paddingVertical: adapt(12),
    backgroundColor: primaryVariant,
    borderRadius: adapt(4),
    minWidth: adapt(sizes.M * 3),
    alignItems: 'center',
  },
  message: {
    ...fonts.body1,
    textAlign: 'left',
  },
})
