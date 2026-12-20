import React from 'react'
import { StyleSheet, View } from 'react-native'

import { t } from '../services/language'
import { transparent, onSurface, secondary } from '../style/colors'
import { adapt } from '../utils'

import { Button } from './Button'

export const ModalActions = ({
  disabled,
  acceptTitle,
  dismissTitle,
  onAccept,
  onDismiss,
  tintColor,
  tintAll,
  style,
}) => {
  const isDisabled = Boolean(disabled)

  const acceptStyle = StyleSheet.flatten([
    styles.button,
    {
      color: tintColor || secondary,
    },
  ])

  return (
    <View style={[styles.container, style]}>
      {typeof onDismiss === 'function' && (
        <Button
          title={dismissTitle || t('cancel')}
          onPress={onDismiss}
          style={tintAll ? acceptStyle : styles.button}
        />
      )}
      {typeof onAccept === 'function' && (
        <Button
          title={acceptTitle || t('ok')}
          onPress={onAccept}
          disabled={isDisabled}
          style={acceptStyle}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
    height: adapt(56),
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: adapt(8),
  },
  button: {
    backgroundColor: transparent,
    color: onSurface,
  },
})
