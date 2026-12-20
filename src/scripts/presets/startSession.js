import {
  getGroups,
  getMessages,
  setConfigured,
  setSession,
  setToken,
  setUser,
} from '../../redux'
import { Api } from '../../services/api'
import { createScript } from '../create'
import { START_SESSION } from '../types'

// Configures api, sets store user and settings values and navigates to appropriate starting route
const promise = async (params, { runAfter } = {}) => {
  const { token, user } = params
  try {
    if (token == null || typeof token !== 'string') {
      throw new Error('Missing or invalid token parameter')
    }
    if (user == null) {
      throw new Error('Missing user parameter')
    }

    Api.setHeader('Authorization', `Bearer ${token}`)
    setToken(token)
    setUser(user)

    getGroups()
    if (user.registrationStep >= 6) {
      getMessages()

      const userPosition = await Api.get('me/current-position')
      if (userPosition.ok && userPosition.data?.address) {
        setSession({ currentPosition: userPosition.data })
      }
    }
  } catch (error) {
    throw error
  }

  setConfigured()
  return true
}

export const startSession = params => {
  return createScript({
    type: START_SESSION,
    promise: props => promise(params, props),
  })
}
