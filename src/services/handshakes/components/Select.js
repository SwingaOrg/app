import React from 'react'
import { FlatList, StyleSheet, View } from 'react-native'
import { connect } from 'react-redux'

import { Image, ListItem, Text } from '../../../components'
import { t } from '../../../services/language'
import { fonts, sizes } from '../../../style'
import { adapt } from '../../../utils'
import {
  USER_APPROVE_TRANSACTION,
  CUSTOMER_APPROVE_TRANSACTION,
} from '../types'
import { default as handshakeStyles } from '../values/style'

import Actions from './Actions'

const Select = ({ actionDidFinish, cancelHandshake, handshakes, userId }) => {
  const mapTransactions = data => {
    return data
      .sort((a, b) => {
        const dateA = new Date(a.updatedAt)
        const dateB = new Date(b.updatedAt)
        return dateB - dateA
      })
      .map(({ user, customer, genericItem, item, ...transaction }) => {
        const isUser = transaction.userId === userId
        const isReturnTransaction = transaction.startDate !== null

        const actionAsUser = isReturnTransaction
          ? t('handshakeSelectReceive')
          : t('handshakeSelectLend')
        const actionAsCustomer = isReturnTransaction
          ? t('handshakeSelectReturn')
          : t('handshakeSelectBorrow')
        const action = isUser ? actionAsUser : actionAsCustomer

        const { firstname, lastname } = isUser ? customer : user
        const fullName = `${firstname} ${lastname}`

        const images = item.images
        const imageUrl = item?.imageUrl || genericItem?.imageUrl
        const imageSelect = images?.default?.url || images?.url || imageUrl
        const itemTitle = item?.title || genericItem?.title

        const title = `${action} ${itemTitle}`
        const subtitle = `${fullName}`

        return {
          title,
          subtitle,
          imageUrl: imageSelect,
          user,
          transaction,
          customer,
          genericItem,
          item,
          isUser,
          isReturnTransaction,
        }
      })
  }

  const selectTransaction = ({ isUser, ...transaction }) => {
    actionDidFinish({
      action: isUser ? USER_APPROVE_TRANSACTION : CUSTOMER_APPROVE_TRANSACTION,
      isUser,
      ...transaction,
    })
  }

  const styles = StyleSheet.flatten([handshakeStyles, customStyles])

  const renderTransaction = ({ title, subtitle, imageUrl, ...transaction }) => {
    const Item = (
      <View style={styles.listItemImageContainer}>
        <Image source={imageUrl} style={styles.listItemImage} />
      </View>
    )

    return (
      <ListItem
        title={title}
        subtitle={subtitle}
        item={Item}
        onPress={() => selectTransaction(transaction)}
        style={styles.listItem}
      />
    )
  }

  return (
    <>
      <View style={styles.content}>
        <View style={styles.listHeader}>
          <Text style={styles.title}>{t('handshakeSelectTitle')}</Text>
        </View>
        <View style={styles.itemsContainer}>
          <FlatList
            style={styles.itemList}
            contentContainerStyle={styles.listContent}
            data={mapTransactions(handshakes)}
            renderItem={({ item }) => renderTransaction(item)}
            keyExtractor={(_, index) => index.toString()}
          />
        </View>
      </View>
      <Actions onDismiss={cancelHandshake} />
    </>
  )
}

const mapStateToProps = state => {
  return {
    userId: state.user.id,
  }
}
const mergeProps = (stateProps, _, ownProps) => {
  return {
    ...ownProps,
    ...stateProps,
  }
}
export default connect(mapStateToProps, null, mergeProps, {
  forwardRef: true,
})(Select)

const customStyles = StyleSheet.create({
  content: {
    padding: 0,
  },
  title: {
    ...fonts.h4,
  },
  listHeader: {
    height: adapt(56),
    justifyContent: 'center',
    paddingHorizontal: sizes.M,
  },
  itemsContainer: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(0,0,0,0.25)',
  },
  itemList: {
    maxHeight: adapt(56) * 4 + adapt(56) / 2 + sizes.S,
    margin: 0,
    padding: 0,
  },
  listContent: {
    paddingHorizontal: sizes.M,
    paddingTop: sizes.S,
    paddingBottom: sizes.S,
  },
  listItem: {
    height: adapt(56),
  },
  listItemImageContainer: {
    width: adapt(40),
    height: adapt(40),
    borderRadius: adapt(40 / 2),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  listItemImage: {
    resizeMode: 'contain',
    width: '60%',
    height: '60%',
  },
})
