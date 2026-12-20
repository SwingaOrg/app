import React from 'react'
import { StatusBar as RNStatusBar } from 'react-native'

import { black } from '../style/colors'
import { iOS } from '../utils'

export const StatusBar = props => {
  const contentStyle = iOS ? 'dark-content' : 'light-content'
  return (
    <RNStatusBar backgroundColor={black} barStyle={contentStyle} {...props} />
  )
}
