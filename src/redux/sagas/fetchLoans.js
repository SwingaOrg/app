import { put, call } from 'redux-saga/effects'

import { Api } from '../../services/api'
import { createQuery } from '../../utils'
import { GET_LOANS_SUCCEEDED, GET_LOANS_FAILED, SET_LOANS } from '../types'

export function* fetchLoans({ params }) {
  const url = createQuery('me/loans', params)
  const response = yield call(Api.get, url)

  if (response.ok) {
    const { data, meta } = response.data
    yield put({ type: GET_LOANS_SUCCEEDED })
    yield put({ type: SET_LOANS, data, meta })
  } else {
    yield put({ type: GET_LOANS_FAILED })
  }
}
