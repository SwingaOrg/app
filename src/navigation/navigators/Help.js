import { createNativeStackNavigator } from '@react-navigation/native-stack'
import React from 'react'

import HelpScreen from '../../scenes/Help/Help'
import { HELP } from '../routes'

const Stack = createNativeStackNavigator()

const Help = () => (
  <Stack.Navigator
    initialRouteName={HELP}
    screenOptions={{
      headerBackButtonDisplayMode: 'minimal',
      headerTransparent: true,
      title: '',
    }}
  >
    <Stack.Screen name={HELP} component={HelpScreen} />
  </Stack.Navigator>
)

export default Help
