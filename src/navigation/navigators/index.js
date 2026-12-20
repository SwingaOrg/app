import { createNativeStackNavigator } from '@react-navigation/native-stack'
import React, { useEffect } from 'react'
import { connect } from 'react-redux'

import { HeaderBackButton } from '../../components'
import { logEvent, getMessages, getSystemSettings } from '../../redux'
import AccountSetup from '../../scenes/AccountSetup/AccountSetup'
import Launcher from '../../scenes/Misc/Launcher'
import Unavailable from '../../scenes/Misc/Unavailable'
import { Scripts, endSession } from '../../scripts'
import { Api } from '../../services/api'
import { Notices } from '../../services/notices'
import { StateMonitor } from '../../services/stateMonitor'
import { Theme } from '../../style'
import { LAUNCHER, UNAVAILABLE, ACCOUNT_SETUP } from '../routes'

import Authentication from './Authentication'
import Session from './Session'

const Stack = createNativeStackNavigator()

const Navigator = ({
  isAuthenticated,
  isConfigured,
  isRegistered,
  isUnavailable,
}) => {
  useEffect(() => {
    if (isConfigured) {
      if (isAuthenticated) {
        Api.addListener('Unauthorized', () => {
          Scripts.add(endSession(), {
            onFinish: Notices.showLoggedOut,
          })
        })

        StateMonitor.addFocusListener('Session', seconds => {
          if (seconds > 10) {
            getMessages()
          }
          if (seconds > 1800) {
            logEvent({ event: 'app_start' })
          }
        })

        logEvent({ event: 'app_start' })
        getSystemSettings()
      } else {
        Api.removeListener('Unauthorized')
        StateMonitor.removeFocusListener('Session')
        getSystemSettings()
      }
    }
  }, [isAuthenticated, isConfigured])

  const selectStack = () => {
    if (!isConfigured) {
      return (
        <>
          <Stack.Screen
            name={LAUNCHER}
            component={Launcher}
            options={{
              headerShown: false,
            }}
          />
        </>
      )
    } else if (!isAuthenticated) {
      return Authentication(Stack, { isAuthenticated })
    } else {
      return isRegistered ? (
        Session(Stack)
      ) : (
        <>
          <Stack.Screen
            name={ACCOUNT_SETUP}
            component={AccountSetup}
            options={{
              headerBackVisible: false,
              headerTransparent: true,
            }}
          />
          <Stack.Screen
            name={UNAVAILABLE}
            component={Unavailable}
            options={{
              headerTransparent: true,
            }}
          />
        </>
      )
    }
  }

  return (
    <Stack.Navigator
      screenOptions={{
        title: '',
        headerBackButtonDisplayMode: 'minimal',
        headerTintColor: Theme.onSurface,
        headerLeft: props =>
          props.canGoBack ? <HeaderBackButton {...props} /> : null,
      }}
    >
      {selectStack()}
    </Stack.Navigator>
  )
}

const mapStateToProps = state => {
  return {
    isAuthenticated: Boolean(state.session.token && state.user.id),
    isConfigured: state.settings.configured,
    isRegistered: state.user.registrationStep >= 6,
  }
}

export const AppNavigator = connect(mapStateToProps)(Navigator)
