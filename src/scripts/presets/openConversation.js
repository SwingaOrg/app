import { CONVERSATION } from '../../navigation/routes'
import { Api } from '../../services/api'
import { createScript } from '../create'
import { navigate } from '../presets/navigate'
import { Scripts } from '../service'
import { OPEN_CONVERSATION } from '../types'

// Retrieves conversation data and navigates to conversation route
const promise = async ({ queryId, correspondentId }, { runAfter } = {}) => {
  const url = `me/conversations/${correspondentId}/${queryId}?order=DESC`
  const response = await Api.get(url)

  if (response.ok) {
    Scripts.add(navigate(CONVERSATION, response.data), { runAfter })
    return true
  } else {
    throw new Error('Could not retrieve conversation')
  }
}

export const openConversation = (queryId, correspondentId) => {
  return createScript({
    type: OPEN_CONVERSATION,
    promise: scriptProps => promise({ queryId, correspondentId }, scriptProps),
  })
}
