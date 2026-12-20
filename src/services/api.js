import { create } from 'apisauce'
import * as Application from 'expo-application'
import Constants from 'expo-constants'
import { Platform } from 'react-native'

import { LogUtils, debugEnabled } from '../utils'

// Default API settings
const defaultHeaders = {
  Accept: 'application/json',
  'Content-Type': 'application/json; charset=utf-8',
  'Version-Code': 'post-push',
  'App-Platform': Platform.OS,
  'App-Version': Application.nativeApplicationVersion,
  'Api-Version': '2.1',
}

// Creates and configures an Api object based on api-sauce
const createApi = () => {
  let listeners = {}

  const log = (message, params, error) => {
    if (!debugEnabled) {
      return
    }

    LogUtils.display({
      name: 'API',
      preview: message,
      value: params || null,
      important: error === true,
    })
  }

  // Create and configure Api
  const api = create({
    baseURL: Constants.expoConfig.extra.apiURL,
    headers: defaultHeaders,
    timeout: 30000,
  })

  const setBaseURL = url => {
    api.setBaseURL(url)
    log(`Api URL set to '${api.getBaseURL()}'`)
  }

  const usesDevelopmentURL = () => {
    return Constants.expoConfig.extra.appFlavor !== 'production'
  }

  api.addMonitor(response => {
    // Detect unauthorized requests and end session when encountered
    if (response.status === 401) {
      handleEvent('Unauthorized')

      // Display connection error notice
    } else if (response.status == null || response.status <= 0) {
      handleEvent('Unconnected')
    }

    return
  })

  const handleEvent = id => {
    log(`Caught Event '${id}'`)
    if (listeners.hasOwnProperty(id)) {
      log(`Listener found for '${id}'`)
    }
    if (typeof listeners[id] === 'function') {
      listeners[id]()
    } else {
      log(`Listener for '${id}' is ${typeof listeners[id]}`)
    }
  }

  const addListener = (id, callback) => {
    if (listeners.hasOwnProperty(id)) {
      return log(`Listener '${id}' already exists`, null, true)
    }
    listeners[id] = callback
    log(`Added listener '${id}'`)
  }

  const removeListener = id => {
    if (!listeners.hasOwnProperty(id)) {
      return log(`Listener '${id}' doesn't exist`, null, true)
    }
    delete listeners[id]
    log(`Removed listener '${id}'`)
  }

  const removeAllListeners = () => {
    Object.keys(listeners).forEach(id => removeListener(id))
  }

  // Configuration functions
  const resetHeaders = () => {
    api.headers = {
      ...defaultHeaders,
    }
    api.setHeaders({ ...defaultHeaders })
    log('Headers reset', api.headers)
  }

  const deleteHeader = key => {
    api.deleteHeader(key)
    log('Removed header', { key, headers: api.headers })
  }

  const setLocale = locale => {
    api.setHeaders({
      ...api.headers,
      'App-Language': locale,
    })
    log('Set locale', api.headers)
  }

  // Endpoint constants
  const REQUESTS = 'queries/'

  // Generic functions
  const get = endpoint => api.get(endpoint)

  const sendRequest = (itemId, message, recipientIds) => {
    const payload = {
      genericItemId: itemId,
      message: message,
      recipients: recipientIds,
    }
    return api.post(REQUESTS, payload)
  }

  const isAuthorized = async () => {
    const response = get('me')
    if (response.ok && response.data.id) {
      return true
    }

    return false
  }

  // Return all functions here
  return {
    setHeader: api.setHeader,
    setHeaders: api.setHeaders,
    resetHeaders,
    deleteHeader,
    setLocale,
    addListener,
    removeListener,
    removeAllListeners,
    usesDevelopmentURL,
    isAuthorized,
    sendRequest,
    setBaseURL,
    get: api.get,
    post: api.post,
    put: api.put,
    delete: api.delete,
    getHost: () => {
      try {
        return new URL(api.getBaseURL()).host
      } catch {
        return 'localhost'
      }
    },
  }
}

export const Api = createApi()
