import React from 'react'
import { StyleSheet, View } from 'react-native'

import { modalRef } from '../modals/service'
import { AppNavigator } from '../navigation/navigators'

import ModalContainer from './ModalContainer'
import NoticeContainer from './NoticeContainer'

const AppContainer = () => {
  return (
    <View style={styles.container}>
      <AppNavigator />
      <ModalContainer ref={modalRef} />
      <NoticeContainer />
    </View>
  )
}

export default AppContainer

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})
