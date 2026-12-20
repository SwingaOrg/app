import React from 'react'
import { Image, StyleSheet, View } from 'react-native'

import { Text } from '../../../components'
import { t } from '../../../services/language'
import { fonts, sizes } from '../../../style'
import { adapt } from '../../../utils'
import { default as handshakeStyles } from '../values/style'

import Actions from './Actions'

const handshakePlaceholder = require('../../../resources/images/placeholder-handshake-arrows.png')

const Empty = ({ finishHandshake }) => {
  const styles = StyleSheet.flatten([handshakeStyles, customStyles])

  return (
    <>
      <View style={styles.content}>
        <Text style={styles.title}>{t('handshakeEmptyTitle')}</Text>
        <View style={styles.placeholderContainer}>
          <Image
            source={handshakePlaceholder}
            style={styles.placeholderImage}
          />
          <Text style={styles.placeholderTitle}>
            {t('handshakeEmptySubtitle')}
          </Text>
          <Text style={styles.placeholderText}>{t('handshakeEmptyText')}</Text>
        </View>
      </View>
      <Actions dismissTitle={t('close')} onDismiss={finishHandshake} />
    </>
  )
}

export default Empty

const customStyles = StyleSheet.create({
  modalContent: {
    padding: sizes.L,
    paddingBottom: 0,
  },
  placeholderContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingVertical: sizes.M,
  },
  placeholderTitle: {
    ...fonts.body1,
    marginTop: sizes.L,
    marginBottom: sizes.XS,
    textAlign: 'center',
  },
  placeholderImage: {
    width: adapt(128),
    height: adapt(128),
    resizeMode: 'contain',
  },
  placeholderText: {
    ...fonts.body2,
    textAlign: 'center',
  },
})
