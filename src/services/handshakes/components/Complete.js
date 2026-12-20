import React, { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'

import { Icon, Text } from '../../../components'
import { LOANS } from '../../../navigation/routes'
import { getLoans } from '../../../redux'
import { navigate } from '../../../scripts/presets/navigate'
import { Scripts } from '../../../scripts/service'
import { t } from '../../../services/language'
import { fonts, sizes } from '../../../style'
import { secondary } from '../../../style/colors'
import { adapt } from '../../../utils'
import { default as handshakeStyles } from '../values/style'

import Actions from './Actions'

const Complete = ({ finishHandshake }) => {
  useEffect(() => {
    getLoans()
  }, [])

  const goToLoans = () => Scripts.add(navigate(LOANS, null, 200))

  const styles = StyleSheet.flatten([handshakeStyles, customStyles])

  return (
    <>
      <View style={styles.content}>
        <Text style={styles.title}>{t('handshakeCompleteTitle')}</Text>
        <View style={styles.placeholderContainer}>
          <Icon name={'done'} color={'#888'} size={adapt(64)} />
          <Text body style={styles.placeholderTitle}>
            {t('handshakeCompleteSubtitle')}
          </Text>
          <Text style={styles.placeholderText}>
            {t('handshakeCompleteText')}
          </Text>
        </View>
      </View>
      <Actions
        acceptTitle={t('handshakeCompleteLoans')}
        onAccept={() => finishHandshake({ onFinish: goToLoans })}
        dismissTitle={t('close')}
        onDismiss={finishHandshake}
        tintColor={secondary}
      />
    </>
  )
}

export default Complete

const customStyles = StyleSheet.create({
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
  placeholderText: {
    ...fonts.body2,
    textAlign: 'center',
  },
})
