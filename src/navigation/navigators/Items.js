import { createNativeStackNavigator } from '@react-navigation/native-stack'
import React from 'react'

import ItemsScreen from '../../scenes/Profile/Items'
import { Theme } from '../../style'
import { ITEMS_TAB } from '../routes'

const Stack = createNativeStackNavigator()

const Items = () => (
  <Stack.Navigator
    initialRouteName={ITEMS_TAB}
    screenOptions={{
      headerTintColor: Theme.onSurface,
      headerBackButtonDisplayMode: 'minimal',
      headerTransparent: false,
      title: '',
    }}
  >
    <Stack.Screen
      name={ITEMS_TAB}
      component={ItemsScreen}
      options={{
        headerTransparent: true,
      }}
    />
  </Stack.Navigator>
)

export default Items
