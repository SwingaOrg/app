import React, { memo } from 'react'
import { StyleSheet } from 'react-native'

import { Card, UserItem } from '../../../components'
import { t } from '../../../services/language'
import { fonts, sizes } from '../../../style'
import { adapt, capitalize } from '../../../utils'

import TitleNotification from './TitleNotification'

export default memo(
  ({
    body,
    item,
    onOpenConversation,
    correspondent,
    query,
    queryId,
    senderId,
    style,
    youWere,
    unreadInConversation,
    ...props
  }) => {
    const itemTitle = query.item?.title || query.customItemTitle || t('unknown')
    const correspondentName = correspondent?.firstname || t('unknown')
    const title = `${t('lend')} ${itemTitle} ${t('to')} ${correspondentName}`

    const hasResponse = query.message !== body

    const commonGroups = correspondent?.commonGroups || []

    const prefix =
      youWere === 'sender' ? capitalize(t('you')) : correspondentName
    const subtitle = hasResponse
      ? `${prefix}: ${body}`
      : t('conversationCanLend')

    const subtitleStyle = StyleSheet.flatten([
      body && {
        fontStyle: 'normal',
      },
    ])

    return (
      <Card style={[styles.container, style]}>
        <TitleNotification title={title} unread={unreadInConversation > 0} />
        <UserItem
          avatarSize={adapt(56)}
          user={correspondent}
          subtitle={subtitle}
          subtitleStyle={subtitleStyle}
          commonGroups={commonGroups}
          onPress={() => onOpenConversation(queryId, correspondent.id)}
          style={styles.user}
        />
      </Card>
    )
  },
  (props, nextProps) => {
    return (
      props.id === nextProps.id &&
      props.body === nextProps.body &&
      props.responseStatus === nextProps.responseStatus &&
      props.query?.updatedAt === nextProps.query?.updatedAt &&
      props.correspondent?.blocked === nextProps.correspondent?.blocked &&
      props.unreadInConversation === nextProps.unreadInConversation
    )
  },
)

const styles = StyleSheet.create({
  container: {
    paddingBottom: sizes.S,
  },
  title: {
    ...fonts.h4,
    marginBottom: sizes.XS,
  },
  user: {
    marginTop: sizes.S,
    marginBottom: sizes.XS,
  },
})
