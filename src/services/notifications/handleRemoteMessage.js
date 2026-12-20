import {
  AndroidImportance,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
} from 'expo-notifications'
import { AppState, Platform } from 'react-native'

import { getMessages } from '../../redux'

import { logNotification } from './log'
import { readNotificationData } from './payload'
import { NEW_MESSAGE, NEW_QUERY_REQUEST, NEW_QUERY_RESPONSE } from './types'

export const CHANNEL_ID = 'swinga'

const MESSAGE_TYPES = new Set([
  NEW_MESSAGE,
  NEW_QUERY_REQUEST,
  NEW_QUERY_RESPONSE,
])

let lastRefreshAt = 0

export const ensureNotificationChannel = async () => {
  if (Platform.OS !== 'android') {
    return
  }

  await setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Swinga',
    importance: AndroidImportance.DEFAULT,
  })
}

const refreshMessages = type => {
  if (!MESSAGE_TYPES.has(type)) {
    return
  }

  const now = Date.now()
  if (now - lastRefreshAt < 1000) {
    return
  }

  lastRefreshAt = now
  getMessages()
}

const systemPresentedNotification = notification => {
  if (!notification) {
    return false
  }
  if (typeof notification === 'string') {
    return notification.length > 0
  }

  return Boolean(notification.body || notification.title || notification.alert)
}

// Android pushes are data-only, so the system will not show them. Present a
// local notification while the app is not in the foreground.
const presentLocalNotification = async notification => {
  const { body, type, ...data } = notification
  if (!body || !type) {
    logNotification('Failed Local Notification: Missing Props', notification)
    return
  }

  await ensureNotificationChannel()
  logNotification('Creating Local Notification', notification)
  await scheduleNotificationAsync({
    content: {
      body,
      data: {
        ...data,
        body,
        type,
      },
    },
    trigger: { channelId: CHANNEL_ID },
  })
}

export const handleReceivedNotification = notification => {
  const data = readNotificationData(notification)
  if (!data?.type || AppState.currentState !== 'active') {
    return
  }

  refreshMessages(data.type)
}

export const handleRemoteMessage = async (message, executionInfo) => {
  const data = readNotificationData(message)
  logNotification('Remote message', data)
  if (!data?.type) {
    return
  }

  const state = executionInfo?.appState || AppState.currentState
  if (state === 'active') {
    refreshMessages(data.type)
    return
  }

  if (
    Platform.OS === 'android' &&
    !systemPresentedNotification(message?.notification)
  ) {
    await presentLocalNotification(data)
  }
}
