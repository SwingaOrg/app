// noinspection SpellCheckingInspection

import React, { useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native'

import { Button, Input } from '../../../components'
import AnimatedBottomPopup from '../../../components/Popup/AnimatedBottomPopup'
import { showInfoModal } from '../../../modals'
import { Api } from '../../../services/api'
import { t as Localizer } from '../../../services/language'
import { Notices } from '../../../services/notices'
import { iOS, LogUtils } from '../../../utils'

const ForgotPassword = ({ inEmail, isVisible, onClose }) => {
  const [email, setEmail] = useState(inEmail || '')

  const requestNewPassword = async () => {
    const payload = { user: { email: email } }
    const response = await Api.post('/me/reset-password', payload)

    try {
      if (response.ok) {
      } else {
      }
    } catch {}

    showInfoModal({
      title: Localizer('forgotPasswordModal.title'),
      text: Localizer('forgotPasswordModal.text'),
      buttonTitle: Localizer('close'),
    })

    onClose && onClose()
  }

  const supportMail = 'mailto:hjalp@swinga.coop'
  const openMailApp = async () => {
    if (iOS) {
      try {
        const canOpen = await Linking.canOpenURL(supportMail)
        if (!canOpen) {
          throw new Error('Kan inte öppna URL')
        }
      } catch (error) {
        LogUtils.error('Failed to open URL', error)
        Notices.show(Localizer('failedToOpenMailApp'))
        return
      }
    }

    const mailUrl = iOS
      ? `${supportMail}?subject="Support av Återställning av Lösenord"&body=${email}`
      : supportMail

    return Linking.openURL(mailUrl)
  }

  const infoText = () => {
    return (
      <>
        <View style={styles.infoText}>
          <Text>
            {Localizer('forgotPasswordInfo1')}
            <TouchableOpacity
              style={styles.emailLink}
              onPress={() => openMailApp()}
            >
              <Text>hjalp@swinga.coop</Text>
            </TouchableOpacity>
            {Localizer('forgotPasswordInfo2')}
          </Text>
        </View>
      </>
    )
  }

  return (
    <AnimatedBottomPopup
      isVisible={isVisible}
      closePopup={onClose}
      header={
        <>
          <Text>
            {Localizer('resetPassword')} {Localizer('password').toLowerCase()}
          </Text>
        </>
      }
      content={
        <>
          <Input
            value={email}
            onChangeText={setEmail}
            placeholder={Localizer('email')}
          />
          <Button title={Localizer('send')} onPress={requestNewPassword} />
          {infoText()}
        </>
      }
    />
  )
}

const styles = StyleSheet.create({
  infoText: {
    marginVertical: 25,
  },
  emailLink: {},
})

export default ForgotPassword
