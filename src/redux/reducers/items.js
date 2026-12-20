import { createReducer } from 'reduxsauce'

import {
  arrayReducerState,
  getReducerData,
  setReducerData,
  setReducerSuccess,
  setReducerError,
} from '../templates'
import {
  SET_ITEMS,
  GET_ITEMS,
  GET_ITEMS_SUCCEEDED,
  GET_ITEMS_FAILED,
} from '../types'

const INITIAL_STATE = {
  ...arrayReducerState({
    perPage: 25,
  }),
}

export const ItemsReducer = createReducer(INITIAL_STATE, {
  [GET_ITEMS]: getReducerData,
  [GET_ITEMS_SUCCEEDED]: setReducerSuccess,
  [GET_ITEMS_FAILED]: setReducerError,
  [SET_ITEMS]: setReducerData,
})
