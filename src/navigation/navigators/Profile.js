import { createNativeStackNavigator } from '@react-navigation/native-stack'
import React from 'react'

import ProfileScreen from '../../scenes/Profile/Profile'
import { onSurface } from '../../style/colors'
import { PROFILE } from '../routes'

const Stack = createNativeStackNavigator()

const Profile = () => (
  <Stack.Navigator
    initialRouteName={PROFILE}
    screenOptions={{
      headerTintColor: onSurface,
      headerBackButtonDisplayMode: 'minimal',
      headerTransparent: true,
      headerTitle: '',
    }}
  >
    <Stack.Screen name={PROFILE} component={ProfileScreen} />
  </Stack.Navigator>
)

export default Profile
