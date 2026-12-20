import { put, call } from 'redux-saga/effects'

import { Api } from '../../services/api'
import { createQuery } from '../../utils'
import { GET_ITEMS_SUCCEEDED, GET_ITEMS_FAILED, SET_ITEMS } from '../types'

export function* fetchItems({ params }) {
  const url = createQuery('items', params)
  const response = yield call(Api.get, url)

  if (response.ok) {
    const { data, meta } = response.data
    yield put({ type: GET_ITEMS_SUCCEEDED })
    yield put({ type: SET_ITEMS, data, meta })
  } else {
    yield put({ type: GET_ITEMS_FAILED })
  }
}
