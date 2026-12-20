import React from 'react'
import { StyleSheet, View } from 'react-native'

import { Text, UserItem } from '../../../components'
import { Api } from '../../../services/api'
import { t } from '../../../services/language'
import { fonts, sizes } from '../../../style'
import { adapt } from '../../../utils'
import { USER_AWAIT_CUSTOMER, CUSTOMER_AWAIT_USER } from '../types'
import { default as handshakeStyles } from '../values/style'

import Actions from './Actions'

const Approval = ({
  actionDidFail,
  actionDidFinish,
  isLoading,
  setLoading,
  transaction,
  customer,
  user,
  item,
  genericItem,
  isUser,
  isReturnTransaction,
}) => {
  const acceptTransactions = async () => {
    if (isLoading) {
      return
    }

    setLoading(true)
    const response = await Api.post(`me/transactions/${transaction.id}/accept`)
    setLoading(false)

    if (response.ok) {
      const action = isUser ? USER_AWAIT_CUSTOMER : CUSTOMER_AWAIT_USER
      return actionDidFinish({ action })
    }

    return actionDidFail(t('handshakeConnectionError'))
  }

  const otherParty = isUser ? customer : user
  const itemTitle = (
    item?.title ||
    genericItem?.title ||
    t('handshakeApproveItemMissing')
  ).toLowerCase()

  const actionAsUser = isReturnTransaction
    ? t('handshakeApproveGettingBack')
    : t('handshakeApproveHandingOver')
  const actionAsCustomer = isReturnTransaction
    ? t('handshakeApproveGivingBack')
    : t('handshakeApproveReceiving')
  const action = `${t('handshakeApproveYou')} ${isUser ? actionAsUser : actionAsCustomer} `
  const directionAsUser = isReturnTransaction ? t('from') : t('to')
  const directionAsCustomer = isReturnTransaction ? t('to') : t('from')
  const direction = isUser ? directionAsUser : directionAsCustomer

  const styles = StyleSheet.flatten([handshakeStyles, customStyles])

  return (
    <>
      <View style={styles.content}>
        <Text style={styles.title}>{t('handshakeApproveTitle')}</Text>
        <Text style={fonts.body2}>
          {action}
          <Text style={styles.itemTitle}>{itemTitle}</Text>
          {` ${direction} ${otherParty.firstname}.`}
        </Text>
        <UserItem
          user={otherParty}
          avatarSize={adapt(48)}
          style={styles.userItem}
        />
        <Text style={styles.text}>{t('handshakeApproveText')}</Text>
      </View>
      <Actions
        acceptTitle={t('okApprove')}
        onAccept={acceptTransactions}
        onDismiss={actionDidFail}
        transaction={transaction}
        style={styles.actions}
      />
    </>
  )
}

export default Approval

const customStyles = StyleSheet.create({
  text: {
    marginBottom: 0,
  },
  itemTitle: {
    ...fonts.body2,
    fontWeight: 'bold',
  },
  itemsContainer: {
    height: adapt(160),
    marginVertical: sizes.M,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.25)',
  },
  itemList: {
    margin: 0,
    padding: 0,
  },
  listItem: {
    marginTop: sizes.S,
  },
  checkboxContainer: {
    marginBottom: sizes.M,
  },
  userItem: {
    marginVertical: sizes.M,
  },
  actions: {
    marginTop: sizes.M,
  },
})
