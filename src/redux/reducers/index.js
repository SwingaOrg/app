import { combineReducers } from 'redux'
import { persistReducer } from 'redux-persist'
import { resettableReducer } from 'reduxsauce'

import {
  loansPersist,
  groupsPersist,
  messagesPersist,
  sessionPersist,
  settingsPersist,
  userPersist,
} from '../persist'

import { GroupsReducer } from './groups'
import { InterestsReducer } from './interests'
import { ItemsReducer } from './items'
import { LoansReducer } from './loans'
import { LogReducer } from './log'
import { MessagesReducer } from './messages'
import { NearbyItemsReducer } from './nearbyItems'
import { NeighboursReducer } from './neighbours'
import { SessionReducer } from './session'
import { SettingsReducer } from './settings'
import { UserReducer } from './user'

// All reducers wrapped with resettable can be reset with dispatch 'RESET_STORE'
const resettable = resettableReducer('RESET_STORE')

export const appReducer = combineReducers({
  interests: InterestsReducer,
  items: ItemsReducer,
  loans: persistReducer(loansPersist, resettable(LoansReducer)),
  groups: persistReducer(groupsPersist, resettable(GroupsReducer)),
  log: resettable(LogReducer),
  messages: persistReducer(messagesPersist, resettable(MessagesReducer)),
  nearbyItems: resettable(NearbyItemsReducer),
  neighbours: resettable(NeighboursReducer),
  session: persistReducer(sessionPersist, SessionReducer),
  settings: persistReducer(settingsPersist, SettingsReducer),
  user: persistReducer(userPersist, resettable(UserReducer)),
})

export { LogActions } from './log'
export { NearbyItemsActions } from './nearbyItems'
