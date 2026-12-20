import AsyncStorage from '@react-native-async-storage/async-storage'
import * as Notifications from 'expo-notifications'
import { AppState, Platform } from 'react-native'

import { openNotification } from '../../scripts/presets/openNotification'
import { Scripts } from '../../scripts/service'
import { Api } from '../api'

import {
  ensureNotificationChannel,
  handleReceivedNotification,
} from './handleRemoteMessage'
import { logNotification } from './log'
import { readNotificationData } from './payload'

const NOTIFICATIONS_REQUESTED_KEY = 'SWINGA_NOTIFICATIONS_REQUESTED'

// Foreground messages update the message list instead of showing a banner.
// Background messages, including Android local notifications, stay visible.
Notifications.setNotificationHandler({
  handleNotification: async () => {
    const show = AppState.currentState !== 'active'
    return {
      shouldShowBanner: show,
      shouldShowList: show,
      shouldPlaySound: show,
      shouldSetBadge: false,
    }
  },
})

let listening = false
let launchHandled = false
let pendingResponse = null
let openedResponseId = null

const responseIdentifier = response =>
  response?.notification?.request?.identifier || null

const openResponse = response => {
  const data = readNotificationData(response)
  if (!data?.type) {
    return
  }

  const identifier = responseIdentifier(response)
  if (identifier && identifier === openedResponseId) {
    return
  }

  openedResponseId = identifier
  Notifications.clearLastNotificationResponse()
  Scripts.add(openNotification(data))
}

const listenForNotifications = () => {
  if (listening) {
    return
  }

  listening = true
  ensureNotificationChannel().catch(() => {
    // Channel creation is retried before a local notification is presented.
  })

  Notifications.addNotificationReceivedListener(handleReceivedNotification)
  Notifications.addNotificationResponseReceivedListener(response => {
    if (!launchHandled) {
      pendingResponse = response
      return
    }

    openResponse(response)
  })
}

const currentLaunchResponse = () =>
  pendingResponse || Notifications.getLastNotificationResponse()

export const getLaunchNotification = () =>
  readNotificationData(currentLaunchResponse())

// Navigation is not ready when a cold start delivers the notification that
// opened the app. Tabs consumes it once the tab navigator is mounted.
export const takeLaunchNotification = () => {
  launchHandled = true
  const response = currentLaunchResponse()
  pendingResponse = null
  const data = readNotificationData(response)

  if (data?.type) {
    openedResponseId = responseIdentifier(response)
  }

  Notifications.clearLastNotificationResponse()
  return data
}

export const enableNotifications = async () => {
  try {
    await ensureNotificationChannel()

    let permissions = await Notifications.getPermissionsAsync()
    if (!permissions.granted) {
      if (Platform.OS === 'android') {
        const hasRequested = await AsyncStorage.getItem(
          NOTIFICATIONS_REQUESTED_KEY,
        )
        if (hasRequested) {
          return false
        }
      }

      permissions = await Notifications.requestPermissionsAsync()
      if (Platform.OS === 'android') {
        await AsyncStorage.setItem(NOTIFICATIONS_REQUESTED_KEY, 'true')
      }
    }

    if (!permissions.granted) {
      return false
    }

    const deviceToken = await Notifications.getDevicePushTokenAsync()
    const token = deviceToken?.data
    if (!token || typeof token !== 'string') {
      return false
    }

    const tokenPayload = {
      token,
      platform: Platform.OS,
      development: __DEV__,
    }
    logNotification('Registering Token', tokenPayload)
    Api.post('me/devices', tokenPayload)
    return true
  } catch (error) {
    logNotification('Failed to enable notifications', error, true)
    return false
  }
}

listenForNotifications()
