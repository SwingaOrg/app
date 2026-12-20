import { useHeaderHeight } from '@react-navigation/elements'
import React, { useState } from 'react'
import { StyleSheet } from 'react-native'

import { Screen, Text } from '../../components'
import { Navigation } from '../../navigation'
import { getMessages } from '../../redux'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { fonts, sizes } from '../../style'
import { secondaryDark } from '../../style/colors'
import {
  screenPaddingHorizontal,
  safeAreaBottom,
  screenPaddingVertical,
} from '../../style/values'
import { iPhoneX } from '../../utils'

import CustomRequestForm from './components/CustomRequestForm'

const CustomRequest = ({ interests }) => {
  const headerHeight = useHeaderHeight()
  const [title, setTitle] = useState('')

  const finishRequest = () => {
    getMessages()
    Notices.show(t('requestSent'))
    Navigation.goBack()
  }

  const handleRequestError = response => {
    if (response?.status > 0) {
      Notices.showUnknownError()
    }
  }

  return (
    <Screen
      scrolling
      name={'Item Request'}
      style={[
        styles.content,
        { paddingTop: screenPaddingVertical + headerHeight },
      ]}
    >
      <Text style={styles.title}>{t('requestTitle')}</Text>
      <CustomRequestForm
        onChangeTitle={setTitle}
        onRequestSent={finishRequest}
        onRequestError={handleRequestError}
        style={styles.request}
        title={title}
        visible={true}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: {},
  content: {
    paddingHorizontal: screenPaddingHorizontal,
  },
  title: {
    ...fonts.h2,
    color: secondaryDark,
    marginBottom: sizes.M,
  },
  request: {
    marginBottom: iPhoneX ? safeAreaBottom + sizes.M : screenPaddingVertical,
  },
})

export default CustomRequest
