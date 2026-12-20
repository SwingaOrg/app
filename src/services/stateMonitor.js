import { AppState } from 'react-native'

import { LogUtils, debugEnabled } from '../utils'

const createStateMonitorService = () => {
  let prevState = AppState.currentState
  let prevDate = new Date()

  let onBlurListeners = {}
  let onFocusListeners = {}

  const log = (message, params, error) => {
    if (!debugEnabled) {
      return
    }

    LogUtils.display({
      name: 'STATE',
      preview: message,
      value: params || null,
      important: error === true,
    })
  }

  const handleFocus = () => {
    const secondsPassed = Math.round((new Date() - prevDate) / 1000)
    log('Handle Focus, seconds passed: ' + secondsPassed)

    Object.keys(onFocusListeners).forEach(key => {
      const callback = onFocusListeners[key]
      if (typeof callback === 'function') {
        log(`Calling Focus Listener '${key}'`)
        callback(secondsPassed)
      }
    })
  }

  const handleBlur = () => {
    prevDate = new Date()
    log('Handle Blur')

    Object.keys(onBlurListeners).forEach(key => {
      const callback = onBlurListeners[key]
      if (typeof callback === 'function') {
        log(`Calling Blur Listener '${key}'`)
        callback()
      }
    })
  }

  const handleAppStateChange = newState => {
    if (prevState.match(/inactive|background/) && newState === 'active') {
      handleFocus()
    } else if (
      prevState === 'active' &&
      newState.match(/inactive|background/)
    ) {
      handleBlur()
    }
    prevState = newState
  }

  const addFocusListener = (id, callback) => {
    if (onFocusListeners.hasOwnProperty(id)) {
      return log(`Focus listener '${id}' already exists`, null, true)
    }
    onFocusListeners[id] = callback
    log(`Added on-focus listener '${id}'`)
  }

  const addBlurListener = (id, callback) => {
    if (onBlurListeners.hasOwnProperty(id)) {
      return log(`Blur listener '${id}' already exists`, null, true)
    }
    onBlurListeners[id] = callback
    log(`Added on-blur listener '${id}'`)
  }

  const removeFocusListener = id => {
    if (!onFocusListeners.hasOwnProperty(id)) {
      return log(`Focus listener '${id}' doesn't exist`, null, true)
    }
    delete onFocusListeners[id]
    log(`Removed focus listener '${id}'`)
  }

  const removeBlurListener = id => {
    if (!onBlurListeners.hasOwnProperty(id)) {
      return log(`Blur listener '${id}' doesn't exist`, null, true)
    }
    delete onBlurListeners[id]
    log(`Removed blur listener '${id}'`)
  }

  const removeAllListeners = () => {
    const blurKeys = Object.keys(onBlurListeners)
    const focusKeys = Object.keys(onFocusListeners)
    blurKeys.forEach(key => removeBlurListener(key))
    focusKeys.forEach(key => removeFocusListener(key))
  }

  const start = () => {
    AppState.addEventListener('change', handleAppStateChange)
    log('Added AppState listener')
  }

  const stop = () => {
    removeAllListeners()
    AppState.removeEventListener('change', handleAppStateChange)
    log('Removed AppState listener')
  }

  return {
    addBlurListener,
    addFocusListener,
    removeBlurListener,
    removeFocusListener,
    removeAllListeners,
    start,
    stop,
  }
}

export const StateMonitor = createStateMonitorService()
