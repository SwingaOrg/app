import Greeting from './components/Greeting'
import Info from './components/Info'
import Request from './components/Request'
import { createModalService } from './service'

export const Modals = createModalService()

export const showGreetingModal = () => {
  Modals.showModal(Greeting, null, 'Greeting')
}

export const showRequestModal = props => {
  Modals.showModal(Request, props, 'Request')
}

export const showInfoModal = props => {
  Modals.showModal(Info, props, 'Info')
}
