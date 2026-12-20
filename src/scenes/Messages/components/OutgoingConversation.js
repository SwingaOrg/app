import React, { memo } from 'react'
import { StyleSheet } from 'react-native'

import { Card, Text, UserItem } from '../../../components'
import { t } from '../../../services/language'
import { fonts, sizes } from '../../../style'
import { textFaded } from '../../../style/colors'
import { adapt, capitalize } from '../../../utils'

import TitleNotification from './TitleNotification'

export default memo(
  ({
    additional,
    body,
    onOpenConversation,
    correspondent,
    query,
    queryId,
    responseStatus,
    style,
    youWere,
    unreadInConversation,
  }) => {
    const hasResponse = responseStatus === 'YES'
    const isCompany = correspondent.companyName

    const commonGroups = correspondent?.commonGroups || []

    const correspondentName = isCompany
      ? correspondent.companyName
      : correspondent?.firstname || t('unknown')

    const itemTitle = query.item?.title || query.customItemTitle || 'Okänt'

    const suffix =
      !isCompany && hasResponse && !additional
        ? ` ${t('from')} ${correspondentName}`
        : ''
    const title = isCompany
      ? `${t('rent')} ${itemTitle}`
      : `${t('borrow')} ${itemTitle}${suffix}`

    const instructions = !hasResponse
      ? t('conversationOffersPlaceholder')
      : additional
        ? t('conversationOffers')
        : `${correspondentName} ${t('conversationOfferedToLend')}`

    const prefix =
      youWere === 'sender' ? capitalize(t('you')) : correspondentName
    const subtitle = body && `${prefix}: ${body}`

    const subtitleStyle = body && {
      fontStyle: 'normal',
    }

    const companyTitleStyle = isCompany && {
      marginBottom: sizes.S,
    }

    const avatarSize = additional ? adapt(40) : adapt(56)
    const userStyle = additional ? {} : styles.user
    const containerStyle = StyleSheet.flatten([
      styles.container,
      additional && { paddingBottom: sizes.M },
      style,
    ])

    return (
      <Card style={containerStyle}>
        <TitleNotification
          title={title}
          unread={unreadInConversation > 0}
          style={companyTitleStyle}
        />
        {!isCompany && <Text style={styles.instructions}>{instructions}</Text>}
        {hasResponse && (
          <>
            <UserItem
              user={correspondent}
              subtitle={subtitle}
              subtitleStyle={subtitleStyle}
              onPress={() => onOpenConversation(queryId, correspondent.id)}
              commonGroups={commonGroups}
              avatarSize={avatarSize}
              style={userStyle}
            />
            {additional?.length > 0 &&
              additional
                .filter(user => user?.id !== correspondent?.id)
                .map(user => renderAdditional({ ...user, onOpenConversation }))}
          </>
        )}
      </Card>
    )
  },
  (props, nextProps) => {
    return (
      props.id === nextProps.id &&
      props.body === nextProps.body &&
      props.responseStatus === nextProps.responseStatus &&
      props.query?.updatedAt === nextProps.query?.updatedAt &&
      props.additional?.length === nextProps.additional?.length &&
      props.correspondent?.blocked === nextProps.correspondent?.blocked &&
      props.unreadInConversation === nextProps.unreadInConversation
    )
  },
)

const renderAdditional = ({
  body,
  onOpenConversation,
  correspondent,
  queryId,
  youWere,
}) => {
  const correspondentName = correspondent?.firstname || t('unknown')
  const prefix = youWere === 'sender' ? t('you') : correspondentName
  const subtitle = body && `${prefix}: ${body}`

  const subtitleStyle = body && {
    fontStyle: 'normal',
  }

  return (
    <UserItem
      key={correspondent.id.toString()}
      user={correspondent}
      subtitle={subtitle}
      subtitleStyle={subtitleStyle}
      onPress={() => onOpenConversation(queryId, correspondent.id)}
      avatarSize={adapt(40)}
      commonGroups={correspondent?.commonGroups}
    />
  )
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: sizes.S,
  },
  title: {
    ...fonts.h4,
    marginBottom: sizes.XS,
  },
  instructions: {
    ...fonts.body2,
    color: textFaded,
    marginBottom: sizes.S,
  },
  user: {
    marginTop: sizes.S,
    marginBottom: sizes.XS,
  },
})
