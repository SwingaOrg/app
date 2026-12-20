import { MESSAGES_STACK } from '../../navigation/routes'
import { getMessages } from '../../redux'
import {
  NEW_MESSAGE,
  NEW_QUERY_REQUEST,
  NEW_QUERY_RESPONSE,
} from '../../services/notifications/types'
import { createScript } from '../create'
import { navigate } from '../presets/navigate'
import { openConversation } from '../presets/openConversation'
import { Scripts } from '../service'
import { OPEN_NOTIFICATION } from '../types'

// Handles interactions when pressed
const promise = async ({ notification }, { runAfter } = {}) => {
  if (!notification) {
    throw new Error('Missing parameter: notification')
  }

  const { type } = notification

  switch (type) {
    case NEW_MESSAGE:
      const { queryId, correspondentId } = notification
      Scripts.add(openConversation(queryId, correspondentId), { runAfter })
      break

    case NEW_QUERY_REQUEST:
      getMessages()
      Scripts.add(navigate(MESSAGES_STACK), { runAfter })
      break

    case NEW_QUERY_RESPONSE:
      getMessages()
      Scripts.add(navigate(MESSAGES_STACK), { runAfter })
      break

    default:
      Scripts.add(navigate(MESSAGES_STACK), { runAfter })
  }

  return true
}

export const openNotification = notification => {
  return createScript({
    type: OPEN_NOTIFICATION,
    promise: scriptProps => promise({ notification }, scriptProps),
  })
}
