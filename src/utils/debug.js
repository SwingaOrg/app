import AsyncStorage from '@react-native-async-storage/async-storage'
import ReactotronRN from 'reactotron-react-native'
import { reactotronRedux } from 'reactotron-redux'

export const debugEnabled = __DEV__

// Only configure Reactotron in development mode
export const Reactotron = debugEnabled
  ? ReactotronRN.configure()
      .useReactNative()
      .use(reactotronRedux())
      .setAsyncStorageHandler(AsyncStorage)
      .connect()
  : null

export class LogUtils {
  static display(props) {
    if (!debugEnabled) {
      return
    }

    const { name, preview, value, important } = props || {}
    Reactotron.display({
      name: name || 'LOG',
      preview: preview || 'Missing Preview',
      important: important === true,
      value,
    })
  }

  static log(message, ...args) {
    if (!debugEnabled) {
      return
    }

    this.display({
      name: 'LOG',
      preview: message,
      value: args,
    })
  }

  static error(message, ...args) {
    if (!debugEnabled) {
      return
    }

    this.display({
      name: 'LOG',
      preview: message,
      value: args,
      important: true,
    })
  }
}

console.tron = LogUtils
