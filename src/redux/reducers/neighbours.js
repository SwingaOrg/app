import { createReducer } from 'reduxsauce'

import {
  arrayReducerState,
  getReducerData,
  setReducerData,
  setReducerSuccess,
  setReducerError,
} from '../templates'
import {
  SET_NEIGHBOURS,
  GET_NEIGHBOURS,
  GET_NEIGHBOURS_SUCCEEDED,
  GET_NEIGHBOURS_FAILED,
} from '../types'

const INITIAL_STATE = {
  ...arrayReducerState({
    perPage: 20,
  }),
}

export const NeighboursReducer = createReducer(INITIAL_STATE, {
  [GET_NEIGHBOURS]: getReducerData,
  [GET_NEIGHBOURS_SUCCEEDED]: setReducerSuccess,
  [GET_NEIGHBOURS_FAILED]: setReducerError,
  [SET_NEIGHBOURS]: setReducerData,
})
