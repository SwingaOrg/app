import { put, call, select } from 'redux-saga/effects'

import { NearbyItemsActions } from '../../redux/reducers/nearbyItems'
import { Api } from '../../services/api'
import {
  selectNearbyItemsFilter,
  selectShowCommercial,
  selectUserInOpenArea,
} from '../selectors'

export function* getNearbyItems() {
  const filter = yield select(selectNearbyItemsFilter)
  const inOpenArea = yield select(selectUserInOpenArea)

  const distance =
    inOpenArea && filter.includeNeighbours ? `&distance=${filter.distance}` : ''

  const groups = Array.isArray(filter?.groups)
    ? `&groups=${filter.groups.join(',')}`
    : ''

  const url = `me/nearby?type=items${distance}${groups}&group-by=interest`
  const response = yield call(Api.get, url)
  if (response.ok) {
    const items = response.data

    let users = []
    const showCommercialItems = yield select(selectShowCommercial)
    if (showCommercialItems) {
      const usersResponse = yield call(Api.get, 'users')
      if (usersResponse.ok) {
        users = usersResponse.data?.data ?? []
      }
    }

    yield put(NearbyItemsActions.setNearbyItems({ data: items, users }))
    yield put(NearbyItemsActions.getNearbyItemsSuccess())
  } else {
    yield put(NearbyItemsActions.getNearbyItemsFailure())
  }
}
