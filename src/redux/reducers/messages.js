import { createReducer } from 'reduxsauce'

import {
  arrayReducerState,
  getReducerData,
  setReducerData,
  setReducerSuccess,
  setReducerError,
} from '../templates'
import {
  SET_MESSAGES,
  GET_MESSAGES,
  GET_MESSAGES_SUCCEEDED,
  GET_MESSAGES_FAILED,
} from '../types'

const INITIAL_STATE = {
  ...arrayReducerState({
    perPage: 15,
  }),
}

const setMessages = (state, props) =>
  setReducerData(state, {
    ...props,
    alwaysSet: true,
  })

export const MessagesReducer = createReducer(INITIAL_STATE, {
  [GET_MESSAGES]: getReducerData,
  [GET_MESSAGES_SUCCEEDED]: setReducerSuccess,
  [GET_MESSAGES_FAILED]: setReducerError,
  [SET_MESSAGES]: setMessages,
})
