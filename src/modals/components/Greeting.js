import React from 'react'
import { StyleSheet, View, Linking } from 'react-native'

import { ModalActions, Text } from '../../components'
import { setFlags } from '../../redux'
import { t } from '../../services/language'
import { enableNotifications } from '../../services/notifications'
import { fonts, sizes } from '../../style'
import { secondary } from '../../style/colors'
import { cardPaddingHorizontal, cardPaddingVertical } from '../../style/values'

const Greeting = ({ dismiss }) => {
  const onModalDisappearing = async () => {
    await enableNotifications()

    setFlags({
      hasSeenGreeting: true,
      requestedNotificationsPermission: true,
    })
  }

  const openHelp = async () => {
    try {
      await Linking.openURL('https://www.swinga.coop/help')
    } catch {
      // No luck
    }
  }

  const parsedText = t('greeting.text', { keyword: t('greeting.keyword') })
  const textParts = parsedText.split(t('greeting.keyword'))
  textParts.splice(
    1,
    0,
    <Text key="keyword" style={styles.link} onPress={openHelp}>
      {t('greeting.keyword')}
    </Text>,
  )

  return (
    <>
      <View style={styles.content}>
        <Text style={styles.title}>{t('greeting.title')}</Text>
        <Text style={styles.text}>{textParts}</Text>
      </View>
      <ModalActions
        acceptTitle={t('welcomeModalButton')}
        onAccept={() => dismiss(onModalDisappearing)}
      />
    </>
  )
}

export default Greeting

const styles = StyleSheet.create({
  content: {
    paddingTop: cardPaddingVertical,
    paddingHorizontal: cardPaddingHorizontal,
  },
  title: {
    ...fonts.h1,
    marginBottom: sizes.L,
  },
  text: {
    ...fonts.body1,
    marginBottom: sizes.M,
  },
  link: {
    color: secondary,
  },
})
