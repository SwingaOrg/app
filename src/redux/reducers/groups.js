import { createReducer } from 'reduxsauce'

import {
  arrayReducerState,
  getReducerData,
  setReducerData,
  setReducerSuccess,
  setReducerError,
} from '../templates'
import {
  SET_GROUPS,
  GET_GROUPS,
  GET_GROUPS_SUCCEEDED,
  GET_GROUPS_FAILED,
} from '../types'

const INITIAL_STATE = {
  ...arrayReducerState({
    perPage: 25,
  }),
}

export const GroupsReducer = createReducer(INITIAL_STATE, {
  [GET_GROUPS]: getReducerData,
  [GET_GROUPS_SUCCEEDED]: setReducerSuccess,
  [GET_GROUPS_FAILED]: setReducerError,
  [SET_GROUPS]: setReducerData,
})
