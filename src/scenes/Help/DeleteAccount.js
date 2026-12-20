// noinspection SpellCheckingInspection

import { useHeaderHeight } from '@react-navigation/elements'
import React from 'react'
import {
  Linking,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Button, Text, Screen } from '../../components'
import { showInfoModal } from '../../modals'
import { Navigation } from '../../navigation'
import { endSession, Scripts } from '../../scripts'
import { Api } from '../../services/api'
import { t as Localizer } from '../../services/language'
import { Notices } from '../../services/notices'
import { Colors, fonts } from '../../style'
import { black, onSurface, transparent } from '../../style/colors'
import {
  buttonHeight,
  screenHeight,
  screenPaddingHorizontal,
  screenPaddingVertical,
  tabBarHeight,
} from '../../style/values'
import { android } from '../../utils'

const DeleteAccount = () => {
  const headerHeight = useHeaderHeight()
  const { top } = useSafeAreaInsets()
  const termsUrl = /*links?.termsUrl?.link ||*/ 'https://swinga.coop/villkor/'

  const goBack = () => {
    Navigation.goBack()
  }

  const onDeleteAccountPressed = () => {
    showInfoModal({
      title: Localizer('deleteAccount'),
      text: Localizer('deleteConfirmation'),
      buttonTitle: Localizer('cancel'),
      acceptTitle: `${Localizer('confirm.yes')}, ${Localizer('delete').toLowerCase()}`,
      onAccept: deleteAccount,
    })
  }

  const deleteAccount = async () => {
    const response = await Api.delete('me')
    if (response.ok) {
      Scripts.add(endSession())
    } else {
      Notices.showUnknownError()
    }
  }

  const openTermsLink = async () => {
    return await Linking.openURL(termsUrl)
  }

  return (
    <Screen
      name={'Delete Account'}
      style={[
        styles.content,
        {
          paddingTop: screenPaddingVertical + headerHeight,
          minHeight: screenHeight - tabBarHeight - (android ? top : 0),
        },
      ]}
      containerStyle={styles.container}
      scrolling
    >
      <Text style={styles.title}>{Localizer('helpCloseAccount')}</Text>
      <Text style={styles.deleteAccountText}>
        {Localizer('deleteAccountDisclaimer', {
          termsUrl: termsUrl.replace('https://', ''),
        })}
      </Text>
      <TouchableWithoutFeedback onPress={openTermsLink}>
        <View>
          <Text>{'Länk till våra villkor: '}</Text>
          <Text style={styles.link}>{termsUrl.replace('https://', '')}</Text>
        </View>
      </TouchableWithoutFeedback>
      <View style={styles.buttonsContainer}>
        <Button
          title={Localizer('delete')}
          style={styles.deleteAccountButton}
          onPress={onDeleteAccountPressed}
        />
        <Button title={Localizer('cancel')} onPress={goBack} />
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: {},
  content: {
    paddingHorizontal: screenPaddingHorizontal,
  },
  title: {
    ...fonts.h1,
    marginTop: 0,
  },

  link: {
    color: Colors.darkTeal,
    textDecorationLine: 'underline',
  },

  deleteAccountText: {
    paddingTop: 20,
    paddingBottom: 40,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginTop: 45,
  },
  deleteAccountButton: {
    color: onSurface,
    borderColor: black,
    borderRadius: buttonHeight / 2,
    borderWidth: 1,
    backgroundColor: transparent,
  },
})

export default DeleteAccount
