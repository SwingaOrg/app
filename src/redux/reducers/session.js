import { createReducer } from 'reduxsauce'

import { matches } from '../../utils'
import { RESET_SESSION, SET_SESSION } from '../types'

const INITIAL_STATE = {
  token: null,
  apple: null,
  areaClosed: false,
  hasFetchedSystemSettings: false,
  lastReadSystemMessage: null,
  newVersion: null,
  currentRoute: null,
  currentPosition: null,
  itemsConditionsChangedAt: null,
  initialTabRoute: null,
}

const setSession = (state, { session }) => {
  return matches(session, state)
    ? state
    : {
        ...state,
        ...session,
      }
}

const resetSession = ({
  apple,
  areaClosed,
  hasFetchedSystemSettings,
  lastReadSystemMessage,
  newVersion,
}) => {
  return {
    ...INITIAL_STATE,
    apple,
    areaClosed,
    hasFetchedSystemSettings,
    lastReadSystemMessage,
    newVersion,
  }
}

export const SessionReducer = createReducer(INITIAL_STATE, {
  [SET_SESSION]: setSession,
  [RESET_SESSION]: resetSession,
})
