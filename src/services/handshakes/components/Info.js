import React, { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { CheckBox, Text } from '../../../components'
import { setFlags } from '../../../redux'
import { t } from '../../../services/language'
import { sizes } from '../../../style'
import { SHOW_TERMS, EMPTY } from '../types'
import { default as handshakeStyles } from '../values/style'

import Actions from './Actions'

const HandshakeInfo = ({
  actionDidFinish,
  cancelHandshake,
  handshakes,
  showHandshakeInfo,
}) => {
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    setFlags({ showHandshakeInfo: !checked })
  }, [checked])

  const goToNext = () => {
    const action = handshakes?.length > 0 ? SHOW_TERMS : EMPTY
    actionDidFinish({ action })
  }

  const styles = StyleSheet.flatten([handshakeStyles, customStyles])

  return (
    <>
      <View style={styles.content}>
        <Text style={styles.title}>{t('handshakeInfoTitle')}</Text>
        <Text style={styles.text}>{t('handshakeInfoTextA')}</Text>
        <Text style={styles.text}>{t('handshakeInfoTextB')}</Text>
        <Text style={[styles.text]}>{t('handshakeInfoTextC')}</Text>
      </View>
      <Actions
        acceptTitle={t('okUnderstood')}
        onAccept={goToNext}
        onDismiss={cancelHandshake}
      />
      <View style={styles.checkboxContainer}>
        <CheckBox
          title={t('handshakeInfoHide')}
          checked={checked}
          onPress={() => setChecked(!checked)}
          style={styles.checkbox}
        />
      </View>
    </>
  )
}

export default HandshakeInfo

const customStyles = StyleSheet.create({
  checkboxContainer: {
    paddingHorizontal: sizes.S,
    paddingBottom: sizes.S,
  },
  checkbox: {
    marginLeft: sizes.S,
    marginVertical: sizes.S,
  },
})
