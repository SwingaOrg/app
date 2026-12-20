import React, { useEffect, useRef, useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'

import { ModalActions, Text } from '../../components'
import { getMessages } from '../../redux'
import { Api } from '../../services/api'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { fonts, sizes } from '../../style'
import { secondary } from '../../style/colors'
import { cardPaddingHorizontal, cardPaddingVertical } from '../../style/values'
import { adapt } from '../../utils'

const maxLength = 250

const Request = ({
  dismiss,
  itemId,
  itemTitle,
  receiver,
  receiverCount,
  recipientIds: recipients,
}) => {
  const [isLoading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [messageLength, setMessageLength] = useState(0)
  const [error, setError] = useState()

  const input = useRef()

  useEffect(() => {
    setMessageLength(message.length)
  }, [message])

  const sendRequest = async () => {
    input.current.blur()

    if (isLoading) {
      return
    }

    const payload = { itemId, message, recipients }

    setLoading(true)
    const response = await Api.post('queries', payload)
    setLoading(false)

    if (response.ok) {
      getMessages()
      dismiss(() => Notices.show(t('requestModalSent')))
    } else if (
      response?.data?.error?.message === 'Similar active request already exists'
    ) {
      setError(t('requestModalAlreadyActive'))
    } else if (response.status > 0) {
      Notices.showUnknownError()
    }
  }

  const getTitle = () => {
    const receivers =
      receiverCount > 0
        ? ` ${t('and')} ${receiverCount} ${t('requestModalAndMoreNeighbours')}`
        : ''
    return `${t('requestModalAsk')} ${receiver}${receivers} ${t('requestModalAboutBorrowing')} ${itemTitle}`
  }

  const getLength = () => {
    return `${messageLength} / ${maxLength}`
  }

  return (
    <>
      <View style={styles.content}>
        <Text style={styles.title}>{getTitle()}</Text>
        {error ? (
          <Text style={styles.error}>{error}</Text>
        ) : (
          <Text style={styles.info}>{t('requestModalText')}</Text>
        )}
        <TextInput
          multiline
          ref={input}
          value={message}
          maxLength={maxLength}
          placeholder={t('requestModalPlaceholder')}
          onChangeText={setMessage}
          autoCapitalize={'sentences'}
          allowFontScaling={false}
          style={styles.input}
        />
        <Text style={styles.length}>{getLength()}</Text>
      </View>
      <ModalActions
        acceptTitle={t('requestModalSend')}
        onAccept={sendRequest}
        dismissTitle={t('cancel')}
        onDismiss={dismiss}
        disabled={messageLength < 1 || messageLength >= maxLength || error}
      />
    </>
  )
}

export default Request

const styles = StyleSheet.create({
  content: {
    padding: cardPaddingHorizontal,
    paddingTop: cardPaddingVertical,
  },
  title: {
    ...fonts.body1,
    marginBottom: sizes.M,
  },
  info: {
    ...fonts.body2,
    marginBottom: sizes.L,
  },
  error: {
    ...fonts.body2,
    color: secondary,
    marginBottom: sizes.L,
  },
  input: {
    height: adapt(128),
    marginBottom: sizes.XS,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.25)',
    padding: sizes.XS,
    paddingHorizontal: sizes.S,
    textAlignVertical: 'top',
  },
  length: {
    ...fonts.caption,
    alignSelf: 'flex-end',
    borderColor: 'rgba(0,0,0,0.25)',
  },
})
