import { put, call } from 'redux-saga/effects'

import { Api } from '../../services/api'
import { createQuery } from '../../utils'
import {
  GET_MESSAGES_SUCCEEDED,
  GET_MESSAGES_FAILED,
  SET_MESSAGES,
} from '../types'

export function* fetchMessages({ params }) {
  const url = createQuery('me/conversations', params)
  const response = yield call(Api.get, url)

  if (response.ok) {
    const { data, meta } = response.data
    yield put({ type: GET_MESSAGES_SUCCEEDED })
    yield put({ type: SET_MESSAGES, data, meta })
  } else {
    yield put({ type: GET_MESSAGES_FAILED })
  }
}
