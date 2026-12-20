import { LoginManager } from 'react-native-fbsdk-next'

import {
  resetFilterGroups,
  resetSession,
  resetStore,
  setToken,
} from '../../redux'
import { Api } from '../../services/api'
import { ScriptPriority, createScript } from '../create'
import { Scripts } from '../service'
import { END_SESSION } from '../types'

import { wait } from './wait'

// Removes stored tokens from storage and api, navigates to auth, and clears store
const promise = async (_, { runAfter } = {}) => {
  LoginManager.logOut()
  Api.deleteHeader('Authorization')
  setToken(null)
  Scripts.add(wait(3000), {
    onFinish: () => {
      resetSession()
      resetStore()
      resetFilterGroups()
    },
    runAfter,
  })
  return true
}

export const endSession = params => {
  return createScript({
    type: END_SESSION,
    promise: props => promise(params, props),
    params: {
      runNext: true,
      clearQueueOnStart: true,
      priority: ScriptPriority.HIGH,
    },
  })
}
