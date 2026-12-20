import { useHeaderHeight } from '@react-navigation/elements'
import React, { useEffect, useRef, useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'
import { connect } from 'react-redux'

import { Html, Input, ModalActions, Screen, Text } from '../../components'
import { Api } from '../../services/api'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { sizes } from '../../style'
import { surface } from '../../style/colors'
import {
  portraitWidth,
  screenPaddingHorizontal,
  screenPaddingVertical,
} from '../../style/values'
import { adapt } from '../../utils'

const Report = ({ navigation, offendedText, route }) => {
  const headerHeight = useHeaderHeight()
  const [id] = useState(route.params?.id)
  const [isEnabled, setEnabled] = useState(false)
  const [isLoading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [type] = useState(route.params?.type)
  const [title, setTitle] = useState(route.params?.title || '')

  const inputTitle = useRef()
  const inputMessage = useRef()

  const handleDismiss = () => {
    navigation.goBack()
  }

  const handleTitleSubmit = () => {
    if (message.length > 0) {
      inputMessage.current.blur()
    } else {
      inputMessage.current.focus()
    }
  }

  const selectTitle = () => {
    const typeKey =
      type === 'user' ? 'user' : type === 'item' ? 'item' : 'content'

    return t('actions.reportType', {
      type: t(`nouns.${typeKey}`).toLocaleLowerCase(),
    })
  }

  const sendReport = async () => {
    if (isLoading) {
      return
    }

    setLoading(true)
    const response = await Api.post('reports', {
      subject: title,
      body: message,
      reference: type && id ? `${type}: ${id}` : null,
    })
    setLoading(false)

    if (response.ok) {
      handleDismiss()
      setTimeout(() => {
        Notices.show(t('reports.reportSent'))
      }, 500)
    } else {
      Notices.show('Ett fel uppstod')
    }
  }

  useEffect(() => {
    setEnabled(title.trim().length > 0 && message.trim().length > 0)
  }, [title, message])

  return (
    <Screen
      scrolling
      name={'Report'}
      style={{ paddingTop: headerHeight + screenPaddingVertical }}
    >
      <View style={styles.content}>
        <Text h2 style={styles.title}>
          {selectTitle()}
        </Text>
        <Input
          ref={inputTitle}
          value={title}
          placeholder={t('reports.whatToReport')}
          onChangeText={setTitle}
          onSubmitEditing={handleTitleSubmit}
          autoCapitalize={'sentences'}
          returnKeyType={'next'}
          maxLength={64}
          style={styles.input}
        />
        <TextInput
          multiline
          ref={inputMessage}
          value={message}
          style={styles.message}
          placeholder={t('reports.whyReport')}
          onChangeText={setMessage}
          blurOnSubmit={true}
          autoCapitalize={'sentences'}
          returnKeyType={'done'}
          maxLength={maxMessageLength}
          allowFontScaling={false}
        />
        <Text caption style={styles.requestLength}>
          {`${message.length} / ${maxMessageLength}`}
        </Text>
        <Text body2 style={styles.reportHeading}>
          {offendedText?.heading || t('reports.reportTitle')}
        </Text>
        <Html
          contentWidth={portraitWidth - screenPaddingHorizontal * 2}
          html={offendedText?.body || t('reports.reportDescription')}
        />
      </View>
      <ModalActions
        disabled={!isEnabled}
        acceptTitle={t('actions.send')}
        onAccept={sendReport}
        onDismiss={handleDismiss}
        style={styles.actions}
      />
    </Screen>
  )
}

const maxMessageLength = 250

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: screenPaddingHorizontal,
  },
  title: {
    marginBottom: sizes.L,
  },
  message: {
    height: adapt(128),
    marginBottom: sizes.XS,
    padding: sizes.XS,
    paddingHorizontal: sizes.S,
    textAlignVertical: 'top',
    backgroundColor: surface,
  },
  requestLength: {
    alignSelf: 'flex-end',
    borderColor: 'rgba(0,0,0,0.25)',
    marginBottom: sizes.L,
  },
  reportHeading: {
    fontWeight: 'bold',
  },
  actions: {
    paddingHorizontal: sizes.M,
    marginTop: sizes.XXL,
  },
})

const mapStateToProps = state => {
  return {
    offendedText: state.settings.system?.texts?.find(
      text => text.code === 'OFFENDED',
    ),
  }
}

export default connect(mapStateToProps)(Report)
