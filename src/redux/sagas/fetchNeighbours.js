import { put, call, select } from 'redux-saga/effects'

import { Api } from '../../services/api'
import { portraitHeight } from '../../style/values'
import { adapt, createQuery, getWindowDimensions, iOS } from '../../utils'
import {
  selectGroupsData,
  selectNeighboursFilter,
  selectUserInOpenArea,
} from '../selectors'
import {
  GET_NEIGHBOURS_SUCCEEDED,
  GET_NEIGHBOURS_FAILED,
  SET_NEIGHBOURS,
} from '../types'

export function* fetchNeighbours({ params }) {
  const filter = yield select(selectNeighboursFilter)
  const userGroups = yield select(selectGroupsData)
  const inOpenArea = yield select(selectUserInOpenArea)

  const groups = Array.isArray(filter.groups)
    ? `?groups=${filter.groups.join(',')}`
    : ''

  const distance =
    !inOpenArea || (userGroups?.length > 0 && !filter.includeNeighbours)
      ? `${groups.length > 0 ? '&' : '?'}distance=null`
      : ''

  const width = Math.round(getWindowDimensions().width)
  const height = Math.round(adapt(208 + (iOS ? portraitHeight / 2 : 0)))
  const offset = iOS ? 0.0075 : 0
  const mapSize = `${groups.length > 0 ? '&' : '?'}map_size=${width}x${height}-${offset}`

  const url = createQuery(`me/neighbours${groups}${distance}${mapSize}`, params)
  const response = yield call(Api.get, url)

  if (response.ok) {
    const { data, meta } = response.data?.neighbours || response.data
    yield put({ type: GET_NEIGHBOURS_SUCCEEDED })
    yield put({ type: SET_NEIGHBOURS, data, meta })
  } else {
    yield put({ type: GET_NEIGHBOURS_FAILED })
  }
}
