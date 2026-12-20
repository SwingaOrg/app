import AsyncStorage from '@react-native-async-storage/async-storage'
import { createMigrate } from 'redux-persist'

const defaultBlacklist = [
  'error',
  'hasError',
  'isLoading',
  'finishedInitialLoading',
]

// Redux persist configuration
export const appPersist = {
  key: 'root',
  storage: AsyncStorage,
  blacklist: [
    'genericItems',
    'interests',
    'items',
    'messages',
    'municipalities',
    'nearbyItems',
    'neighbours',
    'loans',
    'session',
    'settings',
    'startup',
    'user,',
  ],
  version: 1,
  migrate: createMigrate(
    {
      1: state => {
        const newState = { ...state }
        delete newState.municipalities
        return newState
      },
    },
    { debug: false },
  ),
}

export const loansPersist = {
  key: 'loans',
  storage: AsyncStorage,
  blacklist: ['active', 'past', ...defaultBlacklist],
}

export const groupsPersist = {
  key: 'groups',
  storage: AsyncStorage,
  blacklist: ['items', ...defaultBlacklist],
}

export const messagesPersist = {
  key: 'messages',
  storage: AsyncStorage,
  blacklist: ['items', ...defaultBlacklist],
}

export const sessionPersist = {
  key: 'session',
  storage: AsyncStorage,
  blacklist: [
    'areaClosed',
    'hasFetchedSystemSettings',
    'hasSeenSystemMessage',
    'newVersion',
    'itemsConditionsChangedAt',
    'currentPosition',
  ],
  version: 1,
  migrate: createMigrate(
    {
      1: state => ({
        ...state,
        currentRoute: null,
      }),
    },
    { debug: false },
  ),
}

export const settingsPersist = {
  key: 'settings',
  storage: AsyncStorage,
  blacklist: ['configured'],
  version: 3,
  migrate: createMigrate(
    {
      1: state => ({
        ...state,
        filters: {
          ...state.filters,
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
        },
      }),
      2: state => {
        const newFlags = { ...state.flags }
        delete newFlags.hasConfiguredFilter
        return {
          ...state,
          filters: {
            ...state.filters,
            neighbours: {
              groups: null,
            },
          },
          flags: newFlags,
        }
      },
      3: state => {
        return {
          ...state,
          filters: {
            ...state.filters,
            neighbours: {
              groups: null,
              includeNeighbours: true,
            },
          },
        }
      },
    },
    { debug: false },
  ),
}

export const userPersist = {
  key: 'user',
  storage: AsyncStorage,
  blacklist: ['genericItems', 'customItems', 'isUpdating', 'updateError'],
}
