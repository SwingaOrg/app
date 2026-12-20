import React, { useEffect, useRef } from 'react'
import { Image, StyleSheet, View } from 'react-native'

import { Text, Indicator } from '../../../components'
import { Api } from '../../../services/api'
import { t } from '../../../services/language'
import { fonts, sizes } from '../../../style'
import { adapt } from '../../../utils'
import { logHandshake } from '../log'
import {
  USER_AWAIT_CUSTOMER,
  CUSTOMER_AWAIT_USER,
  TRANSACTION_COMPLETE,
} from '../types'
import { default as handshakeStyles } from '../values/style'

import Actions from './Actions'

const handshakePlaceholder = require('../../../resources/images/placeholder-handshake.png')

const Await = ({
  action,
  actionDidFail,
  actionDidFinish,
  transaction,
  isReturnTransaction,
}) => {
  const interval = useRef(false)
  const timeout = useRef(false)

  const onTimeout = () => {
    if (transaction) {
      Api.post(`me/transactions/${transaction.id}/reject`)
    }
    actionDidFail()
  }

  const getTransaction = async () => {
    const response = await Api.get(`me/transactions/${transaction.id}`)
    if (!response.ok) {
      actionDidFail(t('handshakeConnectionError'))
      return null
    }

    return response.data
  }

  const checkTransactionStatus = async () => {
    const current = await getTransaction()
    if (!current) {
      return false
    }

    const {
      handshakeAcceptedByUser,
      handshakeAcceptedByCustomer,
      returnHandshakeAcceptedByUser,
      returnHandshakeAcceptedByCustomer,
      startDate,
      returnedDate,
    } = current

    const isAccepted =
      handshakeAcceptedByUser !== null && handshakeAcceptedByCustomer !== null
    const returnIsAccepted =
      returnHandshakeAcceptedByUser !== null &&
      returnHandshakeAcceptedByCustomer !== null

    logHandshake('Check Status', {
      handshakeAcceptedByUser,
      handshakeAcceptedByCustomer,
      isAccepted,
      returnHandshakeAcceptedByUser,
      returnHandshakeAcceptedByCustomer,
      returnIsAccepted,
      startDate,
      returnedDate,
    })

    if (action === USER_AWAIT_CUSTOMER) {
      if (
        (!isReturnTransaction && isAccepted) ||
        (isReturnTransaction && returnIsAccepted)
      ) {
        return actionDidFinish({ action: TRANSACTION_COMPLETE })
      }
    } else if (action === CUSTOMER_AWAIT_USER) {
      if (
        (!isReturnTransaction && startDate) ||
        (isReturnTransaction && returnedDate)
      ) {
        return actionDidFinish({ action: TRANSACTION_COMPLETE })
      }
    }

    return false
  }

  useEffect(() => {
    interval.current = setInterval(checkTransactionStatus, 3000)
    timeout.current = setTimeout(onTimeout, 60000)

    return () => {
      clearInterval(interval.current)
      clearTimeout(timeout.current)
    }
  }, [])

  const styles = StyleSheet.flatten([handshakeStyles, customStyles])

  return (
    <>
      <View style={styles.content}>
        <Text style={styles.title}>{t('handshakeAwaitTitle')}</Text>
        <Text style={styles.text}>{t('handshakeAwaitText')}</Text>
        <Indicator style={styles.indicator} delay={0} loading={true} />
        <View style={styles.awaitContainer}>
          <View style={styles.awaitBackground}>
            <Image source={handshakePlaceholder} style={styles.awaitImage} />
          </View>
        </View>
      </View>
      <Actions transaction={transaction} onDismiss={actionDidFail} />
    </>
  )
}

export default Await

const customStyles = StyleSheet.create({
  content: {
    padding: sizes.L,
    paddingBottom: 0,
  },
  text: {
    ...fonts.body1,
    marginBottom: sizes.S,
  },
  indicator: {
    position: 'absolute',
    top: sizes.L,
    right: sizes.L,
  },
  awaitContainer: {
    marginVertical: sizes.M,
    alignItems: 'center',
  },
  awaitBackground: {
    width: adapt(128),
    height: adapt(128),
    alignItems: 'center',
    justifyContent: 'center',
  },
  awaitImage: {
    width: adapt(128),
    height: adapt(128),
    resizeMode: 'contain',
  },
})
