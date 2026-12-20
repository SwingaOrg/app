import React from 'react'
import { Linking, StyleSheet, View } from 'react-native'

import { Text } from '../../../components'
import { t } from '../../../services/language'
import { fonts, sizes } from '../../../style'
import {
  USER_APPROVE_TRANSACTION,
  CUSTOMER_APPROVE_TRANSACTION,
  SELECT_HANDSHAKE,
} from '../types'
import { default as handshakeStyles } from '../values/style'

import Actions from './Actions'

const Terms = ({
  actionDidFinish,
  cancelHandshake,
  isUser,
  transaction,
  links,
}) => {
  const onAccepting = () => {
    const action = transaction
      ? isUser
        ? USER_APPROVE_TRANSACTION
        : CUSTOMER_APPROVE_TRANSACTION
      : SELECT_HANDSHAKE

    actionDidFinish({ action })
  }

  const agreementUrl =
    links?.agreementUrl?.link || 'http://www.swingabazaar.se/avtal'
  const cleanUrl = agreementUrl
    .replace('https://', '')
    .replace('http://', '')
    .replace('www.', '')

  const styles = StyleSheet.flatten([handshakeStyles, customStyles])

  return (
    <>
      <View style={styles.content}>
        <Text style={styles.title}>{t('handshakeTermsTitle')}</Text>
        <Text style={styles.text}>{t('handshakeTermsText')}</Text>
        <View style={styles.termsContainer}>
          <Text caption style={styles.term}>
            {t('handshakeTermsTermA')}
          </Text>
          <Text caption style={styles.term}>
            {t('handshakeTermsTermB')}
          </Text>
          <Text style={styles.term}>{t('handshakeTermsTermC')}</Text>
          <Text style={styles.term}>{t('handshakeTermsTermD')}</Text>
        </View>
        <Text style={styles.link}>
          {t('handshakeTermsLink')}
          {'\n'}
          <Text
            style={{ textDecorationLine: 'underline' }}
            onPress={() => Linking.openURL(agreementUrl)}
          >
            {cleanUrl}
          </Text>
        </Text>
      </View>
      <Actions
        acceptTitle={t('handshakeTermsContinue')}
        onAccept={onAccepting}
        onDismiss={cancelHandshake}
      />
    </>
  )
}

export default Terms

const customStyles = StyleSheet.create({
  text: {
    ...fonts.body1,
    marginBottom: 8,
  },
  termsContainer: {
    padding: sizes.S,
  },
  term: {
    ...fonts.caption,
    marginBottom: sizes.S,
  },
  link: {
    ...fonts.body1,
    marginBottom: sizes.M,
  },
})
