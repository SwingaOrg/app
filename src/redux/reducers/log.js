import { createReducer } from 'reduxsauce'

import { SET_BACKLOG, CLEAR_BACKLOG, LOG_EVENT } from '../types'

const INITIAL_STATE = {
  backlog: [],
}

const setBacklog = (state, { data }) => {
  if (!Array.isArray(data)) {
    return state
  }
  return {
    ...state,
    backlog: data.slice(0, 10),
  }
}

const clearBacklog = state => {
  return {
    ...state,
    backlog: [],
  }
}

export const LogActions = {
  logEvent: payload => ({ type: LOG_EVENT, payload }),
  setBacklog: data => ({ type: SET_BACKLOG, data }),
  clearBacklog: () => ({ type: CLEAR_BACKLOG }),
}

export const LogReducer = createReducer(INITIAL_STATE, {
  [SET_BACKLOG]: setBacklog,
  [CLEAR_BACKLOG]: clearBacklog,
})
