import React from 'react'
import { StyleSheet } from 'react-native'

import { ModalActions } from '../../../components'
import { Api } from '../../../services/api'
import { t } from '../../../services/language'
import { sizes } from '../../../style'

const Actions = ({
  transaction,
  acceptTitle,
  dismissTitle,
  onDismiss,
  style,
  ...props
}) => {
  const cancel = () => {
    if (transaction) {
      Api.post(`me/transactions/${transaction.id}/reject`)
    }
    onDismiss()
  }

  return (
    <ModalActions
      acceptTitle={acceptTitle || t('ok')}
      dismissTitle={dismissTitle || t('cancel')}
      onDismiss={cancel}
      style={[styles.container, style]}
      {...props}
    />
  )
}

export default Actions

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: sizes.M,
  },
})
