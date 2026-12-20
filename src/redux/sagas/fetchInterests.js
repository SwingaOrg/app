import { put, call } from 'redux-saga/effects'

import { Api } from '../../services/api'
import {
  SET_INTERESTS,
  GET_INTERESTS_SUCCEEDED,
  GET_INTERESTS_FAILED,
} from '../types'

export function* fetchInterests() {
  const response = yield call(Api.get, 'interests')

  if (response.ok) {
    const { data } = response.data
    yield put({ type: SET_INTERESTS, data })
    yield put({ type: GET_INTERESTS_SUCCEEDED })
  } else {
    yield put({ type: GET_INTERESTS_FAILED })
  }
}
