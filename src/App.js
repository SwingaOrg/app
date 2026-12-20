import { NavigationContainer } from '@react-navigation/native'
import React, { useCallback, useEffect, useRef } from 'react'
import { StatusBar, StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { KeyboardProvider } from 'react-native-keyboard-controller'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'

import AppContainer from './containers/AppContainer'
import { Navigation } from './navigation'
import {
  HELP,
  HOME_STACK,
  ITEMS_TAB,
  NEARBY_ITEMS,
  PROFILE,
} from './navigation/routes'
import { navigationRef } from './navigation/service'
import { store, persistor, setSession } from './redux'
import { Api } from './services/api'
import './services/notifications'
import { Notices } from './services/notices'
import { StateMonitor } from './services/stateMonitor'

const App = () => {
  const noticedAt = useRef(null)

  const handleConnectionError = useCallback(() => {
    const date = new Date()
    if (
      !noticedAt.current ||
      date.getTime() - noticedAt.current.getTime() > 10000
    ) {
      Notices.showConnectionError()
      noticedAt.current = date
    }
  }, [])

  const handleNavigation = useCallback(() => {
    const currentRoute = Navigation.getRouteName()
    let initialTabRoute

    if ([NEARBY_ITEMS, PROFILE, ITEMS_TAB, HELP].includes(currentRoute)) {
      initialTabRoute = HOME_STACK
    }

    const updatedSession = {
      currentRoute,
      ...(initialTabRoute && { initialTabRoute }),
    }
    setSession(updatedSession)
  }, [])

  useEffect(() => {
    console.tron.log('Mounting Swinga')

    Api.addListener('Unconnected', () => {
      handleConnectionError()
    })

    StateMonitor.start()

    return () => {
      console.tron.log('Unmounting Swinga')
      Api.removeAllListeners()
      StateMonitor.removeAllListeners()
      StateMonitor.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Provider store={store}>
      <PersistGate persistor={persistor}>
        <GestureHandlerRootView style={styles.root}>
          <KeyboardProvider>
            <SafeAreaProvider>
              <StatusBar barStyle={'dark-content'} />
              <NavigationContainer
                ref={navigationRef}
                onStateChange={handleNavigation}
              >
                <AppContainer />
              </NavigationContainer>
            </SafeAreaProvider>
          </KeyboardProvider>
        </GestureHandlerRootView>
      </PersistGate>
    </Provider>
  )
}

export default App

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
})
