import { Modals } from '../../modals'

import Handshake from './components/Handshake'
import { logHandshake } from './log'

export const createHandshakeService = () => {
  const startHandshake = props => {
    if (!props) {
      throw new Error('Missing Handshake Props')
    }
    logHandshake('Start Handshake', props)
    Modals.showModal(Handshake, props, 'Handshake')
  }

  const endHandshake = () => {
    logHandshake('End Handshake')
    Modals.dismissModal('Handshake')
  }

  const showButton = () => {
    logHandshake('Show Button Deprecated', null, true)
  }

  const hideButton = () => {
    logHandshake('Hide Button Deprecated', null, true)
  }

  return {
    startHandshake,
    endHandshake,
    showButton,
    hideButton,
  }
}
