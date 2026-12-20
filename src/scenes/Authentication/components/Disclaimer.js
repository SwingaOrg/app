import React from 'react'
import { StyleSheet, View, Linking } from 'react-native'

import { Text } from '../../../components'
import { t } from '../../../services/language'
import { fonts } from '../../../style'
import { darkerGrey } from '../../../style/colors'

const Disclaimer = ({ style, links }) => {
  const showTerms = () => {
    const termsUrl = links?.termsUrl?.link || 'http://swingabazaar.se/villkor/'
    Linking.openURL(termsUrl)
  }

  const textStyle = StyleSheet.flatten([
    fonts.body2,
    {
      color: style.color || darkerGrey,
    },
  ])

  const linkStyle = StyleSheet.flatten([textStyle, styles.link])

  return (
    <View style={[styles.container, style]}>
      <Text style={textStyle}>{t('policyNoteRegistering')}</Text>
      <Text style={linkStyle} onPress={showTerms}>
        {t('policyNoteTerms')}
      </Text>
      <Text style={linkStyle} onPress={showTerms}>
        {t('policyNotePrivacy')}
      </Text>
      <Text style={textStyle}>{t('policyNoteAnd')}</Text>
      <Text style={linkStyle} onPress={showTerms}>
        {t('policyNoteCommunity')}
      </Text>
    </View>
  )
}

export default Disclaimer

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  link: {
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
})
