import { createNativeStackNavigator } from '@react-navigation/native-stack'
import React from 'react'

import MessagesScreen from '../../scenes/Messages/Messages'
import { Theme } from '../../style'
import { MESSAGES } from '../routes'

const Stack = createNativeStackNavigator()

const Messages = () => (
  <Stack.Navigator
    initialRouteName={MESSAGES}
    screenOptions={{
      headerTintColor: Theme.onSurface,
      headerBackButtonDisplayMode: 'minimal',
      headerTransparent: true,
      title: '',
    }}
  >
    <Stack.Screen name={MESSAGES} component={MessagesScreen} />
  </Stack.Navigator>
)

export default Messages
