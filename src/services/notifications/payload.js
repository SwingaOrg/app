const readContent = content => {
  const data =
    content?.data && typeof content.data === 'object' ? content.data : {}
  const type = data.type
  if (!type) {
    return null
  }

  return {
    ...data,
    body: data.body || content.body,
    type,
  }
}

const readDataMap = data => {
  if (!data || typeof data !== 'object') {
    return null
  }

  const { dataString, ...fields } = data
  let parsed = {}
  if (typeof dataString === 'string' && dataString.trim().startsWith('{')) {
    try {
      parsed = JSON.parse(dataString)
    } catch {
      parsed = {}
    }
  }

  const type = fields.type || parsed.type
  if (!type) {
    return null
  }

  const stringBody =
    typeof dataString === 'string' && !dataString.trim().startsWith('{')
      ? dataString
      : undefined

  return {
    ...parsed,
    ...fields,
    type,
    body: fields.body || parsed.body || stringBody,
  }
}

// Accepts an Expo notification, a notification response, or an FCM/APNs task payload.
export const readNotificationData = source => {
  if (!source || typeof source !== 'object') {
    return null
  }

  if (source.notification?.request?.content) {
    return readContent(source.notification.request.content)
  }

  if (source.request?.content) {
    return readContent(source.request.content)
  }

  if (source.data && typeof source.data === 'object') {
    return readDataMap(source.data)
  }

  if (source.type) {
    return source
  }

  return null
}
