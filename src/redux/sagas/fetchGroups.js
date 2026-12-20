import { put, call, select } from 'redux-saga/effects'

import { Api } from '../../services/api'
import { createQuery } from '../../utils'
import { selectSettingsFilters } from '../selectors'
import {
  GET_GROUPS_SUCCEEDED,
  GET_GROUPS_FAILED,
  SET_GROUPS,
  SET_FILTERS,
} from '../types'

export function* fetchGroups({ params }) {
  const url = createQuery('me/groups', params)
  const response = yield call(Api.get, url)

  if (response.ok) {
    const { data, meta } = response.data
    yield put({ type: GET_GROUPS_SUCCEEDED })
    yield put({ type: SET_GROUPS, data, meta })

    const groupIds = data.map(g => g.id)
    const filters = yield select(selectSettingsFilters)

    yield put({
      type: SET_FILTERS,
      key: 'nearbyItems',
      values: {
        ...filters.nearbyItems,
        ...(!Array.isArray(filters.nearbyItems?.groups) && {
          distance: 5,
          includeNeighbours: true,
          groups: groupIds,
        }),
        ...(filters.nearbyItems?.groups?.some(
          grp => !groupIds.includes(grp),
        ) && {
          groups: filters.nearbyItems.groups.filter(grp =>
            groupIds.includes(grp),
          ),
        }),
      },
    })

    yield put({
      type: SET_FILTERS,
      key: 'request',
      values: {
        ...filters.request,
        ...(!Array.isArray(filters.request?.groups) && {
          distance: 5,
          includeNeighbours: true,
          groups: groupIds,
        }),
        ...(filters.request?.groups?.some(grp => !groupIds.includes(grp)) && {
          groups: filters.request.groups.filter(grp => groupIds.includes(grp)),
        }),
      },
    })

    yield put({
      type: SET_FILTERS,
      key: 'neighbours',
      values: {
        ...filters.neighbours,
        ...(!Array.isArray(filters.neighbours?.groups) && {
          groups: groupIds,
        }),
        ...(filters.neighbours?.groups?.some(
          grp => !groupIds.includes(grp),
        ) && {
          groups: filters.neighbours.groups.filter(grp =>
            groupIds.includes(grp),
          ),
        }),
      },
    })
  } else {
    yield put({ type: GET_GROUPS_FAILED })
  }
}
