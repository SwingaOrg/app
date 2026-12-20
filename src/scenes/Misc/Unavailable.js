import { useHeaderHeight } from '@react-navigation/elements'
import React from 'react'
import { Linking, StyleSheet } from 'react-native'
import { connect } from 'react-redux'

import { Screen, Text } from '../../components'
import { t } from '../../services/language'
import { fonts, sizes } from '../../style'
import {
  screenPaddingHorizontal,
  screenPaddingVertical,
} from '../../style/values'

const Unavailable = ({ links }) => {
  const headerHeight = useHeaderHeight()
  const contactMail = links?.contactMail?.link || 'mailto:hej@swinga.coop'
  const cleanMail = contactMail.replace('mailto:', '')

  return (
    <Screen
      scrolling
      name={'Unavailable'}
      style={[
        styles.content,
        { paddingTop: screenPaddingVertical + headerHeight },
      ]}
    >
      <Text style={styles.title}>{t('unavailableTitle')}</Text>
      <Text style={styles.text}>{t('unavailableTextA')}</Text>
      <Text style={styles.text}>
        {t('unavailableTextB1')}
        <Text secondary onPress={() => Linking.openURL(contactMail)}>
          {cleanMail}
        </Text>
        {t('unavailableTextB2')}
      </Text>
      <Text style={styles.text}>{t('unavailableTextC')}</Text>
      <Text style={styles.text}>{t('unavailableTextD')}</Text>
    </Screen>
  )
}

const mapStateToProps = state => {
  return {
    links: state.settings.system?.links,
  }
}

export default connect(mapStateToProps)(Unavailable)

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: screenPaddingHorizontal,
    alignItems: 'flex-start',
  },
  title: {
    ...fonts.h1,
    marginBottom: sizes.L,
  },
  text: {
    marginBottom: sizes.M,
  },
})
