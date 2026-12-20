import React, { memo } from 'react'
import { StyleSheet, View } from 'react-native'

import { t } from '../services/language'
import { sizes } from '../style'
import { secondary, white } from '../style/colors'
import { adapt } from '../utils'

import { Avatar } from './Avatar'
import { Icon } from './Icon'
import { ListItem } from './ListItem'

export const UserItem = memo(
  ({
    avatarSize,
    showAddress,
    showDistance,
    subtitle,
    title,
    commonGroups,
    user: { address, blocked, images, imageUrl, ...user },
    ...props
  }) => {
    const hasTitle = typeof title === 'string'
    const hasSubtitle = typeof subtitle === 'string'
    const userAddress = showAddress !== false ? address : ''

    const hasCommonGroup =
      Array.isArray(commonGroups) && commonGroups.length > 0

    const avatar = blocked ? (
      <View style={styles.locked}>
        <Icon name={'lock'} color={white} />
      </View>
    ) : (
      <Avatar
        imageSource={images?.default?.url || images?.url || imageUrl}
        initials={hasTitle ? title[0] : selectInitals(user)}
        size={avatarSize || adapt(48)}
      />
    )

    return (
      <ListItem
        item={avatar}
        spacing={sizes.S}
        subtitle={blocked ? 'Blockerad' : hasSubtitle ? subtitle : userAddress}
        subtitleStyle={blocked && { color: secondary }}
        title={hasTitle ? title : selectName(user)}
        note={
          hasCommonGroup
            ? commonGroups.length > 1
              ? `${commonGroups[0]?.groupName || '?'} ${t('common.etc')}`
              : commonGroups[0]?.groupName || '?'
            : undefined
        }
        {...props}
      />
    )
  },
  (props, nextProps) => {
    return (
      props.user?.blocked === nextProps.user?.blocked &&
      props.action === nextProps.action &&
      props.profileImage === nextProps.profileImage &&
      props.subtitle === nextProps.subtitle &&
      props.avatarSize === nextProps.avatarSize
    )
  },
)

const selectInitals = ({ companyName, firstname, lastname }) => {
  return companyName?.length > 0
    ? companyName[0]
    : firstname?.length > 0 && lastname?.length > 0
      ? `${firstname?.[0]}${lastname?.[0]}`
      : firstname?.length > 0
        ? firstname.length[0]
        : '?'
}

const selectName = ({ companyName, firstname, lastname }) => {
  return companyName?.length > 0
    ? companyName
    : firstname?.length > 0 && lastname?.length > 0
      ? `${firstname} ${lastname}`
      : firstname.length > 0
        ? firstname
        : 'Okänd'
}

const styles = StyleSheet.create({
  locked: {
    backgroundColor: secondary,
    width: adapt(48),
    height: adapt(48),
    borderRadius: adapt(24),
    alignItems: 'center',
    justifyContent: 'center',
  },
})
