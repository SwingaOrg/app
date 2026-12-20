import { delay } from '../../utils'
import { createScript } from '../create'
import { WAIT } from '../types'

/**
 * Waits for a given amount of time
 * @param {*} ms - Time to wait in milliseconds
 */
export const wait = ms => {
  return createScript({
    type: WAIT,
    promise: () => promise({ ms }),
  })
}

const promise = async ({ ms }) => {
  await delay(ms || 500)
  return true
}
