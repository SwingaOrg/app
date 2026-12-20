import { createReducer } from 'reduxsauce'

import {
  SET_NEARBY_ITEMS,
  GET_NEARBY_ITEMS,
  GET_NEARBY_ITEMS_SUCCESS,
  GET_NEARBY_ITEMS_FAILURE,
} from '../types'

const INITIAL_STATE = {
  data: [],
  error: false,
  isLoading: false,
  finishedInitialLoading: false,
  users: [],
}

const setNearbyItems = (state, { data, users }) => {
  return {
    ...state,
    data,
    users: users || [],
  }
}

const getNearbyItems = state => {
  return {
    ...state,
    error: false,
    isLoading: true,
  }
}

const getNearbyItemsSuccess = state => {
  return {
    ...state,
    error: false,
    isLoading: false,
    finishedInitialLoading: true,
  }
}

const getNearbyItemsFailure = state => {
  return {
    ...state,
    error: true,
    isLoading: false,
    finishedInitialLoading: true,
  }
}

export const NearbyItemsActions = {
  setNearbyItems: ({ data, users }) => ({
    type: SET_NEARBY_ITEMS,
    data,
    users,
  }),
  getNearbyItems: () => ({ type: GET_NEARBY_ITEMS }),
  getNearbyItemsSuccess: () => ({ type: GET_NEARBY_ITEMS_SUCCESS }),
  getNearbyItemsFailure: () => ({ type: GET_NEARBY_ITEMS_FAILURE }),
}

export const NearbyItemsReducer = createReducer(INITIAL_STATE, {
  [SET_NEARBY_ITEMS]: setNearbyItems,
  [GET_NEARBY_ITEMS]: getNearbyItems,
  [GET_NEARBY_ITEMS_SUCCESS]: getNearbyItemsSuccess,
  [GET_NEARBY_ITEMS_FAILURE]: getNearbyItemsFailure,
})
