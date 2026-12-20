import { createNativeStackNavigator } from '@react-navigation/native-stack'
import React from 'react'

import NearbyItemsScreen from '../../scenes/Items/NearbyItems'
import { Theme } from '../../style'
import { NEARBY_ITEMS } from '../routes'

const Stack = createNativeStackNavigator()

const Home = () => (
  <Stack.Navigator
    initialRouteName={NEARBY_ITEMS}
    screenOptions={{
      headerTintColor: Theme.onSurface,
      headerBackButtonDisplayMode: 'minimal',
      headerTransparent: false,
      title: '',
    }}
  >
    <Stack.Screen
      name={NEARBY_ITEMS}
      component={NearbyItemsScreen}
      options={{
        headerTransparent: true,
      }}
    />
  </Stack.Navigator>
)

export default Home
