import { LogUtils, debugEnabled } from '../../utils'

export const logHandshake = (message, data, error) => {
  if (!debugEnabled) {
    return
  }

  LogUtils.display({
    name: 'HANDSHAKE',
    preview: message,
    value: data,
    important: error === true,
  })
}
