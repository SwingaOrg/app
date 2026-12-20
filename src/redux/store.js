import { createStore, compose, applyMiddleware } from 'redux'
import { persistStore, persistReducer } from 'redux-persist'
import createSagaMiddleware from 'redux-saga'

import { Reactotron, debugEnabled } from '../utils'

import { appPersist } from './persist'
import { appReducer } from './reducers'
import { appSaga } from './sagas'
import { RESET_STORE } from './types'

const sagaMiddleware = createSagaMiddleware()
const storeMiddleware = debugEnabled
  ? compose(applyMiddleware(sagaMiddleware), Reactotron.createEnhancer())
  : applyMiddleware(sagaMiddleware)

// Create store with persist reducer and middleware
export const store = createStore(
  persistReducer(appPersist, appReducer),
  storeMiddleware,
)

export const resetStore = () => {
  store.dispatch({ type: RESET_STORE })
}

// Create persist store
export const persistor = persistStore(store)

// Start saga monitoring
sagaMiddleware.run(appSaga)

export default () => {
  return { store, persistor, resetStore }
}
