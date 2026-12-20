import Toast from 'react-native-toast-message'

import { t } from './language'

const LOG_KEY = 'Notices'

const createNoticeService = () => {
  let activeText = null

  const show = text => {
    if (typeof text !== 'string' || activeText != null) {
      return
    }

    activeText = text
    console.tron.log(`${LOG_KEY}: show(${text})`)
    Toast.show({
      type: 'notice',
      text1: text,
      onHide: () => {
        activeText = null
      },
    })
  }

  const showConnectionError = () => {
    show(t('noticesConnectionError'))
  }

  const showLoggedOut = () => {
    show(t('noticesLoggedOut'))
  }

  const showUnknownError = () => {
    show(t('noticesUnknownError'))
  }

  return {
    show,
    showConnectionError,
    showLoggedOut,
    showUnknownError,
  }
}

export const Notices = createNoticeService()
