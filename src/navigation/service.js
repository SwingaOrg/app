// Reference: React-Navigation documentation
import React from 'react'

import { LogUtils, debugEnabled } from '../utils'

export const navigationRef = React.createRef()

export const createNavigationService = () => {
  const log = (message, params, error) => {
    if (!debugEnabled) {
      return
    }

    LogUtils.display({
      name: 'NAVIGATION',
      preview: message,
      value: params || null,
      important: error === true,
    })
  }

  const dispatch = action => {
    log('Dispatch', action)
    navigationRef.current?.dispatch(action)
  }

  const goBack = () => {
    log('Go Back')
    navigationRef.current?.goBack()
  }

  const navigate = (route, params) => {
    // v7 navigate pushes a new screen and ignores nested navigators.
    // navigateDeprecated keeps the previous behavior: return to a screen
    // already on the stack, and resolve screens inside child navigators.
    navigationRef.current?.navigateDeprecated(route, params)
    log(`Navigate to ${route}`, params)
  }

  const getRouteName = () => {
    return navigationRef.current.getCurrentRoute().name
  }

  return {
    dispatch,
    getRouteName,
    goBack,
    navigate,
  }
}
