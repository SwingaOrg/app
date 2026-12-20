import React from 'react'

import { LogUtils, debugEnabled } from '../utils'

export const modalRef = React.createRef()

export const createModalService = () => {
  let iteration = 0

  const log = (message, value, error) => {
    if (!debugEnabled) {
      return
    }

    LogUtils.display({
      name: 'MODAL',
      preview: message,
      value: value || null,
      important: error === true,
    })
  }

  const hasActiveModal = () => {
    return modalRef.current?.hasActiveComponent() === true
  }

  const getActiveModalId = () => {
    return modalRef.current?.getActiveId()
  }

  const getActiveModalProps = () => {
    return modalRef.current?.getActiveProps()
  }

  const getActiveModalType = () => {
    return modalRef.current?.getActiveType()
  }

  /**
   * Sets global modal to appear with given component
   * @param {*} component - Modal content
   * @param {*} props - Modal properties
   * @param {*} type - Modal type
   */
  const showModal = (component, props, type = 'Undefined') => {
    try {
      iteration += 1
      modalRef.current.showModal(component, props, type, iteration)
      log(`Show ${type}`, props)
      return iteration
    } catch ({ message, ...error }) {
      log(message, error, true)
    }

    return
  }

  // Dismiss current modal
  const dismissActiveModal = () => {
    try {
      if (hasActiveModal()) {
        log(`Dismiss ${getActiveModalType()}`)
        modalRef.current.dismissModal()
        return true
      }
    } catch ({ message, ...error }) {
      log(message, error, true)
    }

    return
  }

  // Dismisses modal of given type if currently active
  const dismissModal = (type = '') => {
    if (getActiveModalType() === type) {
      return dismissActiveModal()
    }

    return
  }

  return {
    showModal,
    dismissModal,
    dismissActiveModal,
    hasActiveModal,
    getActiveModalId,
    getActiveModalProps,
    getActiveModalType,
  }
}
