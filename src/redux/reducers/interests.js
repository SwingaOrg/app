import { createReducer } from 'reduxsauce'

import {
  arrayReducerState,
  getReducerData,
  setReducerData,
  setReducerSuccess,
  setReducerError,
} from '../templates'
import {
  SET_INTERESTS,
  GET_INTERESTS,
  GET_INTERESTS_SUCCEEDED,
  GET_INTERESTS_FAILED,
} from '../types'

const INITIAL_STATE = {
  ...arrayReducerState({
    perPage: 100,
  }),
}

export const InterestsReducer = createReducer(INITIAL_STATE, {
  [GET_INTERESTS]: getReducerData,
  [GET_INTERESTS_SUCCEEDED]: setReducerSuccess,
  [GET_INTERESTS_FAILED]: setReducerError,
  [SET_INTERESTS]: setReducerData,
})
