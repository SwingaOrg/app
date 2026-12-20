import { Api } from '../../services/api'
import { Handshakes } from '../../services/handshakes'
import { EMPTY, SHOW_TERMS } from '../../services/handshakes/types'
import { Notices } from '../../services/notices'
import { createScript } from '../create'
import { PREPARE_HANDSHAKE } from '../types'

const promise = async ({ userId }) => {
  const response = await Api.get('me/transactions')
  if (response.ok) {
    const { data } = response.data

    // If user has no active transactions, show only handshakes info notice unless flagged as hidden
    if (!Array.isArray(data) || data.length === 0) {
      Handshakes.startHandshake({ action: EMPTY })
      return
    }

    if (!userId) {
      throw new Error("Missing parameter 'userId'")
    }

    const single = data.length === 1
    const { user, customer, genericItem, item, ...transaction } = data[0]

    Handshakes.startHandshake({
      handshakes: data,
      transaction: single ? transaction : null,
      user: single ? user : null,
      customer: single ? customer : null,
      genericItem: single ? genericItem : null,
      item: single ? item : null,
      isReturnTransaction: single ? transaction.startDate != null : null,
      isUser: single ? transaction.userId === userId : null,
      action: SHOW_TERMS,
    })
  } else if (response.status > 0) {
    Notices.showUnknownError()
    return false
  }

  return true
}

export const prepareHandshake = params => {
  return createScript({
    type: PREPARE_HANDSHAKE,
    promise: props => promise(params, props),
  })
}
