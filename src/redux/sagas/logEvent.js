import { put, call, select } from 'redux-saga/effects'

import { LogActions } from '../../redux/reducers/log'
import { Selectors } from '../../redux/selectors'
import { Api } from '../../services/api'

export function* logEvent(action) {
  const { payload } = action
  const { event, timestamp: payloadTimestamp } = payload
  const storedBacklog = yield select(Selectors.backlog)
  const backlog = [...storedBacklog]

  if (event) {
    const response = yield call(Api.post, 'logs', payload)
    if (!response.status) {
      const timestamp =
        payloadTimestamp ||
        new Date().toISOString().substring(0, 19).replace('T', ' ')
      const newBacklogItem = { event, timestamp }
      backlog.splice(0, 0, newBacklogItem)
      yield put(LogActions.setBacklog([...backlog]))
    }
    if (!response.ok) {
      return
    }
  } else {
    console.tron.log('IGNORING LOG EVENT', action)
  }

  if (backlog.length > 0) {
    const backlogItem = backlog.splice(0, 1)[0]
    yield put(LogActions.setBacklog([...backlog]))
    yield put(LogActions.logEvent(backlogItem))
  }
}
