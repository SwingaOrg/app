import { createReducer } from 'reduxsauce'

import {
  arrayReducerState,
  getReducerData,
  setReducerData,
  setReducerSuccess,
  setReducerError,
} from '../templates'
import {
  SET_LOANS,
  GET_LOANS,
  GET_LOANS_SUCCEEDED,
  GET_LOANS_FAILED,
} from '../types'

const INITIAL_STATE = {
  ...arrayReducerState({
    perPage: 25,
  }),
}

export const LoansReducer = createReducer(INITIAL_STATE, {
  [GET_LOANS]: getReducerData,
  [GET_LOANS_SUCCEEDED]: setReducerSuccess,
  [GET_LOANS_FAILED]: setReducerError,
  [SET_LOANS]: setReducerData,
})
