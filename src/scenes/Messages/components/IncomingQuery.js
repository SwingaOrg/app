import React, { memo } from 'react'
import { StyleSheet, View } from 'react-native'

import { Card, Text, UserItem, Button, Date } from '../../../components'
import { t } from '../../../services/language'
import { fonts, sizes } from '../../../style'
import { primaryVariant } from '../../../style/colors'
import {
  cardPaddingHorizontal,
  cardPaddingVertical,
} from '../../../style/values'
import { adapt } from '../../../utils'

import TitleNotification from './TitleNotification'

export default memo(
  ({ item, onResponse, correspondent, query, style, unreadInConversation }) => {
    const itemTitle = query.item?.title || query.customItemTitle || 'Okänt'
    const title = `${t('queryCanYouLend')} ${itemTitle}?`

    const commonGroups = correspondent?.commonGroups || []

    return (
      <Card style={[styles.container, style]}>
        <View style={styles.content}>
          <TitleNotification
            title={title}
            unread={unreadInConversation > 0}
            style={styles.title}
          />
          <UserItem
            avatarSize={adapt(56)}
            user={correspondent}
            commonGroups={commonGroups}
            style={styles.user}
          />
          <View style={styles.messageContainer}>
            <Text style={styles.message}>{query.message}</Text>
          </View>
          <Date date={query.createdAt} align={'left'} />
        </View>
        <View style={styles.actions}>
          <Button
            plain
            title={t('queryDontHave')}
            onPress={() => onResponse(query.id, 'DONT HAVE')}
          />
          <Button
            plain
            title={t('queryNotNow')}
            onPress={() => onResponse(query.id, 'NOT NOW')}
          />
          <Button
            primary
            title={t('queryCanLend')}
            onPress={() => onResponse(query.id, 'YES')}
          />
        </View>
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
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  content: {
    paddingHorizontal: cardPaddingHorizontal,
    paddingTop: cardPaddingVertical,
  },
  title: {
    ...fonts.h4,
    marginBottom: sizes.S,
  },
  user: {
    marginTop: sizes.S,
  },
  messageContainer: {
    padding: sizes.S,
    marginTop: sizes.M,
    borderRadius: sizes.XS,
    backgroundColor: primaryVariant,
  },
  message: {
    ...fonts.body2,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: sizes.S,
  },
})
