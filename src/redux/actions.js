import { store } from './store'
import {
  SET_FLAGS,
  SET_SETTINGS,
  REFRESH_SETTINGS,
  SET_SESSION,
  RESET_SESSION,
  SET_USER,
  GET_NEARBY_ITEMS,
  GET_MESSAGES,
  SET_MESSAGES,
  LOG_EVENT,
  GET_INTERESTS,
  GET_NEIGHBOURS,
  SET_LOANS,
  GET_LOANS,
  GET_GROUPS,
  SET_INTERESTS,
  SET_NEARBY_ITEMS,
  GET_SYSTEM_SETTINGS,
  SET_FILTERS,
  SET_GROUPS,
  ADD_GROUP_TO_FILTERS,
  RESET_FILTER_GROUPS,
} from './types'

const dispatch = action => store.dispatch(action)

export const setFlags = flags => dispatch({ type: SET_FLAGS, flags })

export const setFilters = (key, values) =>
  dispatch({ type: SET_FILTERS, key, values })

export const addGroupToFilters = groupId =>
  dispatch({ type: ADD_GROUP_TO_FILTERS, groupId })

export const resetFilterGroups = () => dispatch({ type: RESET_FILTER_GROUPS })

export const setSettings = settings =>
  dispatch({ type: SET_SETTINGS, settings })

export const getSystemSettings = () => dispatch({ type: GET_SYSTEM_SETTINGS })
export const setSystemSettings = system => setSettings({ system })

export const refreshSettings = () => dispatch({ type: REFRESH_SETTINGS })

export const setSession = session => dispatch({ type: SET_SESSION, session })

export const resetSession = () => dispatch({ type: RESET_SESSION })

export const setUser = data => dispatch({ type: SET_USER, data })

export const getInterests = () => dispatch({ type: GET_INTERESTS })
export const setInterests = ({ data, meta }) =>
  dispatch({ type: SET_INTERESTS, data, meta })

export const getLoans = () => dispatch({ type: GET_LOANS })
export const setLoans = data => dispatch({ type: SET_LOANS, data })

export const getGroups = () => dispatch({ type: GET_GROUPS })
export const setGroups = ({ data, meta }) =>
  dispatch({ type: SET_GROUPS, data, meta })

export const getMessages = () => dispatch({ type: GET_MESSAGES })

export const setMessages = ({ data, meta }) =>
  dispatch({ type: SET_MESSAGES, data, meta })

export const getNearbyItems = () => dispatch({ type: GET_NEARBY_ITEMS })
export const setNearbyItems = payload =>
  dispatch({ type: SET_NEARBY_ITEMS, payload })

/** Note: Fetches both neighbours, group members and commercial users, despite its name */
export const getNeighbours = (params = { perPage: 20 }) =>
  dispatch({ type: GET_NEIGHBOURS, params })

export const logEvent = payload => dispatch({ type: LOG_EVENT, payload })

/**
 * Shortcuts
 */
export const setConfigured = () => setSettings({ configured: true })

export const setToken = token => setSession({ token })
