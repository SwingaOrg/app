import { Navigation } from '../../navigation'
import { delay } from '../../utils'
import { createScript } from '../create'
import { NAVIGATE } from '../types'

// Runs a navigation action through the navigation service
const promise = async ({ route, delay: delayMs, params }) => {
  if (!route) {
    throw new Error('Missing navigation parameter')
  }

  Navigation.navigate(route, params)
  await delay(delayMs || 0)
  return true
}

/**
 * Navigates to specified route
 * @param {string} route - Navigation route
 * @param {Object} params - Navigation parameters
 * @param {number} wait - Delay script finishing in milliseconds
 */
export const navigate = (route, params, wait) => {
  return createScript({
    type: NAVIGATE,
    promise: () => promise({ route, delay: wait, params }),
    params: {
      takeLatest: true,
    },
  })
}
