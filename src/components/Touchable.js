import React from 'react'
import { TouchableOpacity } from 'react-native'

import { iOS } from '../utils'

export const Touchable = props => {
  return iOS ? (
    <TouchableOpacity {...props} />
  ) : (
    <TouchableOpacity useForeground={true} {...props} />
  )
}
