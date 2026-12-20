import React, { Component } from 'react'

import { Modal } from '../components'

const INITIAL_STATE = {
  showModal: false,
  renderContent: false,
  modalId: null,
  modalProps: null,
  modalType: null,
}

export default class ModalContainer extends Component {
  constructor(props) {
    super(props)
    this.state = {
      ...INITIAL_STATE,
    }

    this.modalContent = null
    this.onDisappearing = null
  }

  showModal = (component, props, type, id) => {
    if (this.modalContent || this.state.renderContent) {
      throw new Error('Modal already active')
    }

    this.modalContent = component
    this.setState(prevState => {
      return {
        ...prevState,
        modalId: id,
        modalProps: props,
        modalType: type,
        showModal: true,
        renderContent: true,
      }
    })
  }

  dismissModal = callback => {
    if (!this.state.renderContent) {
      throw new Error('No modal set')
    }
    this.onDisappearing = callback
    this.setState({ showModal: false })
  }

  unmountModal = () => {
    if (typeof this.onDisappearing === 'function') {
      this.onDisappearing.call()
    }

    this.onDisappearing = null
    this.modalContent = null
    this.setState({ ...INITIAL_STATE })
  }

  setProps = props => {
    if (!this.state.renderContent) {
      throw new Error('No modal set')
    }

    this.setState(({ modalProps, ...prevState }) => {
      return {
        ...prevState,
        modalProps: {
          ...modalProps,
          ...props,
        },
      }
    })
  }

  hasActiveComponent = () => this.state.showModal && Boolean(this.modalContent)
  getActiveId = () => this.state.showModal && this.state.modalId
  getActiveProps = () => this.state.showModal && this.state.modalProps
  getActiveType = () => this.state.showModal && this.state.modalType

  renderContent = () => {
    if (!this.modalContent) {
      return null
    }

    const contentProps = {
      dismiss: this.dismissModal,
      setProps: this.setProps,
      ...this.state.modalProps,
    }

    const Content = this.modalContent

    return <Content {...contentProps} />
  }

  render() {
    return (
      <Modal
        visible={this.state.showModal}
        onDisappearing={this.unmountModal}
        onRequestClose={null}
      >
        {this.renderContent()}
      </Modal>
    )
  }
}
