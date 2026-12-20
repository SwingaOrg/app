import { createReducer } from 'reduxsauce'

import { SET_USER } from '../types'

const INITIAL_STATE = {
  id: null,
  email: null,
  firstname: null,
  lastname: null,
  address: null,
  zipcode: null,
  city: null,
  municipality: null,
  municipalityId: null,
  lat: null,
  lng: null,
  preferedDistance: null,
  unreadMessages: 0,
  facebookUser: null,
  itemsCount: 0,
  registrationStep: 0,
  role: null,
  showCommercialItems: true,
  showNonCommercialItems: true,
  interests: [],
  items: [],
}

const setUser = (state, { data }) => {
  return {
    ...state,
    ...data,
  }
}

export const UserReducer = createReducer(INITIAL_STATE, {
  [SET_USER]: setUser,
})
