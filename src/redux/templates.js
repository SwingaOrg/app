import { matches } from '../utils'

/**
 * Standard redux state fields
 */
export const defaultReducerState = {
  hasError: false,
  isLoading: false,
  finishedInitialLoading: false,
  dateFetched: null,
}

/**
 * Returns a standard array-based redux data model state
 * @param {Object} meta - Meta options
 * @param {number} perPage - Initial items per page
 * @param {number} currentPage - Initial page
 */
export const arrayReducerState = (meta = {}) => {
  return {
    data: [],
    meta: {
      perPage: 25,
      currentPage: 0,
      totalPages: 0,
      totalCount: 0,
      ...meta,
    },
    ...defaultReducerState,
  }
}

/**
 * Standard object-based redux data model state
 */
export const objectReducerState = {
  data: {},
  ...defaultReducerState,
}

/**
 * Add reducer data
 * @param {Object} state - Reducer state
 * @param {Object} action - Action
 * @param {(Object[]|Object)} action.data - Payload
 */
export const addReducerData = (state, { data }) => {
  const newData = data.filter(({ id }) => !state.data.find(d => d.id === id))

  return {
    ...state,
    data: newData.length > 0 ? state.data.concat(newData) : state.data,
  }
}

/**
 * Set reducer to loading state
 * @param {Object} state - Reducer state
 */
export const getReducerData = state => {
  return {
    ...state,
    isLoading: true,
  }
}

/**
 * Set reducer data unless new data is identical to last
 * @param {Object} state - Reducer state
 * @param {Object} action - Action
 * @param {(Object[]|Object)} action.data - Payload
 * @param {Object} action.meta - Meta
 * @param {string[]} action.matchables - Fields to check for matching data
 * @param {boolean} action.alwaysSet - If true the new data is always used and won't match against previous
 */
export const setReducerData = (
  state,
  { data, meta, matchables, alwaysSet },
) => {
  if (alwaysSet !== true) {
    const fields = matchables || ['id', 'updatedAt']
    const dataMatches = (data && matches(data, state.data, fields)) || !data
    const metaMatches = (meta && matches(meta, state.meta, fields)) || !meta

    if (dataMatches && metaMatches) {
      return state
    }
  }

  return {
    ...state,
    data: data
      ? Array.isArray(data)
        ? data
        : {
            ...state.data,
            ...data,
          }
      : state.data,
    meta: meta
      ? {
          ...state.meta,
          ...meta,
        }
      : state.meta,
  }
}

/**
 * Set reducer meta object
 * @param {Object} state - Reducer state
 * @param {Object} action - Action
 * @param {Object} action.meta - Meta object
 */
export const setReducerMeta = (state, { meta }) => {
  return {
    ...state,
    meta: {
      ...state.meta,
      ...meta,
    },
  }
}

/**
 * Flag reducer as retrieving data
 * @param {Object} state - Reducer state
 */
export const setReducerLoading = state => {
  return {
    ...state,
    hasError: false,
    isLoading: true,
  }
}

/**
 * Flag reducer as successfully retrieved data
 * @param {Object} state - Reducer state
 */
export const setReducerSuccess = state => {
  return {
    ...state,
    hasError: false,
    isLoading: false,
    finishedInitialLoading: true,
    dateFetched: new Date().toISOString(),
  }
}

/**
 * Flag reducer has failed in retrieving data
 * @param {Object} state - Reducer state
 */
export const setReducerError = state => {
  return {
    ...state,
    hasError: true,
    isLoading: false,
    finishedInitialLoading: true,
  }
}
