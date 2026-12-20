import { put, call, select } from 'redux-saga/effects'

import { Api } from '../../services/api'
import { selectSession } from '../selectors'
import { SET_SESSION, SET_SETTINGS } from '../types'

export function* fetchSystemSettings() {
  const session = yield select(selectSession)

  if (!session.hasFetchedSystemSettings) {
    const response = yield call(Api.get, 'settings')

    if (response.ok) {
      yield put({
        type: SET_SETTINGS,
        settings: {
          system: response.data,
        },
      })
      yield put({
        type: SET_SESSION,
        session: {
          hasFetchedSystemSettings: true,
        },
      })
    }
  }
}
