import { takeLatest, all } from 'redux-saga/effects'

import {
  GET_ITEMS,
  GET_INTERESTS,
  GET_LOANS,
  GET_GROUPS,
  GET_MESSAGES,
  GET_NEARBY_ITEMS,
  GET_NEIGHBOURS,
  GET_SYSTEM_SETTINGS,
  LOG_EVENT,
} from '../types'

import { fetchGroups } from './fetchGroups'
import { fetchInterests } from './fetchInterests'
import { fetchItems } from './fetchItems'
import { fetchLoans } from './fetchLoans'
import { fetchMessages } from './fetchMessages'
import { fetchNeighbours } from './fetchNeighbours'
import { fetchSystemSettings } from './fetchSystemSettings'
import { getNearbyItems } from './getNearbyItems'
import { logEvent } from './logEvent'

export function* appSaga() {
  yield all([
    takeLatest(LOG_EVENT, logEvent),

    takeLatest(GET_ITEMS, fetchItems),

    takeLatest(GET_INTERESTS, fetchInterests),

    takeLatest(GET_LOANS, fetchLoans),

    takeLatest(GET_GROUPS, fetchGroups),

    takeLatest(GET_MESSAGES, fetchMessages),

    takeLatest(GET_NEARBY_ITEMS, getNearbyItems),

    takeLatest(GET_NEIGHBOURS, fetchNeighbours),

    takeLatest(GET_SYSTEM_SETTINGS, fetchSystemSettings),
  ])
}
