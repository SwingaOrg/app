import { createReducer } from 'reduxsauce'

import { matches } from '../../utils'
import {
  SET_FLAGS,
  SET_SETTINGS,
  REFRESH_SETTINGS,
  RESET_SETTINGS,
  SET_FILTERS,
  ADD_GROUP_TO_FILTERS,
  RESET_FILTER_GROUPS,
} from '../types'

const INITIAL_STATE = {
  version: null,
  configured: false,
  email: null,
  locale: null,
  filters: {
    request: {
      distance: 5,
      includeNeighbours: true,
      groups: null,
    },
    nearbyItems: {
      distance: 5,
      includeNeighbours: true,
      groups: null,
    },
    neighbours: {
      groups: null,
      includeNeighbours: true,
    },
  },
  flags: {
    requestedNotificationsPermission: false,
    showHandshakeInfo: true,
    hasSeenGreeting: false,
  },
  system: null,
}

const addGroupToFilters = (state, { groupId }) => {
  if (typeof groupId !== 'number') {
    return state
  }

  const requestGroups = state.filters?.request?.groups || []
  const nearbyItemsGroups = state.filters?.nearbyItems?.groups || []
  const neighboursGroups = state.filters?.neighbours?.groups || []

  return {
    ...state,
    filters: {
      ...state.filters,
      request: {
        ...state.filters?.request,
        groups: !requestGroups.includes(groupId)
          ? requestGroups.concat([groupId])
          : requestGroups,
      },
      nearbyItems: {
        ...state.filters?.nearbyItems,
        groups: !nearbyItemsGroups.includes(groupId)
          ? nearbyItemsGroups.concat([groupId])
          : nearbyItemsGroups,
      },
      neighbours: {
        ...state.filters?.neighbours,
        groups: !neighboursGroups.includes(groupId)
          ? neighboursGroups.concat([groupId])
          : neighboursGroups,
      },
    },
  }
}

const resetFilterGroups = state => {
  return {
    ...state,
    filters: {
      ...state.filters,
      request: {
        ...state.filters?.request,
        groups: null,
      },
      nearbyItems: {
        ...state.filters?.nearbyItems,
        groups: null,
      },
      neighbours: {
        ...state.filters?.neighbours,
        groups: null,
      },
    },
  }
}

const setSettings = (state, { settings }) => {
  return matches(settings, state)
    ? state
    : {
        ...state,
        ...settings,
      }
}

const setFlags = (state, { flags }) => {
  return matches(flags, state.flags)
    ? state
    : {
        ...state,
        flags: {
          ...state.flags,
          ...flags,
        },
      }
}

const setFilters = (state, { key, values }) => {
  return matches(values, state[key]?.values)
    ? state
    : {
        ...state,
        filters: {
          ...state.filters,
          [key]: {
            ...state.filters?.[key],
            ...values,
          },
        },
      }
}

const refreshSettings = state => {
  const newSettings = Object.keys(INITIAL_STATE).reduce((obj, key) => {
    obj[key] = state.hasOwnProperty(key) ? state[key] : INITIAL_STATE[key]
    return obj
  }, {})

  const flags = Object.keys(INITIAL_STATE.flags).reduce((obj, key) => {
    obj[key] = state.flags?.hasOwnProperty(key)
      ? state.flags[key]
      : INITIAL_STATE.flags[key]
    return obj
  }, {})

  return {
    ...newSettings,
    flags,
  }
}

const resetSettings = () => {
  return {
    ...INITIAL_STATE,
  }
}

export const SettingsReducer = createReducer(INITIAL_STATE, {
  [SET_FLAGS]: setFlags,
  [SET_FILTERS]: setFilters,
  [SET_SETTINGS]: setSettings,
  [REFRESH_SETTINGS]: refreshSettings,
  [RESET_SETTINGS]: resetSettings,
  [ADD_GROUP_TO_FILTERS]: addGroupToFilters,
  [RESET_FILTER_GROUPS]: resetFilterGroups,
})
