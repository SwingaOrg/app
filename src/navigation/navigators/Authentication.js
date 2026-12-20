import React from 'react'

import LoginScreen from '../../scenes/Authentication/Login'
import RegisterScreen from '../../scenes/Authentication/Register'
import WelcomeScreen from '../../scenes/Authentication/Welcome'
import DebugScreen from '../../scenes/Misc/DebugOptions'
import FacebookScreen from '../../scenes/Misc/Facebook'
import {
  WELCOME,
  LOGIN,
  REGISTER,
  FACEBOOK_LOGIN,
  DEBUG_OPTIONS,
} from '../routes'

const Authentication = (Stack, { isAuthenticated } = {}) => (
  <>
    <Stack.Screen
      name={WELCOME}
      component={WelcomeScreen}
      options={{
        headerTransparent: true,
        animationTypeForReplace: isAuthenticated ? 'push' : 'pop',
      }}
    />
    <Stack.Screen
      name={LOGIN}
      component={LoginScreen}
      options={{
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={REGISTER}
      component={RegisterScreen}
      options={{
        headerTransparent: true,
      }}
    />
    <Stack.Screen
      name={FACEBOOK_LOGIN}
      component={FacebookScreen}
      options={{
        headerShown: false,
      }}
    />
    <Stack.Screen
      name={DEBUG_OPTIONS}
      component={DebugScreen}
      options={{
        headerTransparent: true,
      }}
    />
  </>
)

export default Authentication
