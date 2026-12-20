import React, { useEffect, useState } from 'react'
import { connect } from 'react-redux'

import { t } from '../../../services/language'
import { Notices } from '../../../services/notices'
import { StateMonitor } from '../../../services/stateMonitor'
import { logHandshake } from '../log'
import {
  SHOW_INFO,
  SHOW_TERMS,
  SELECT_HANDSHAKE,
  USER_AWAIT_CUSTOMER,
  CUSTOMER_AWAIT_USER,
  USER_APPROVE_TRANSACTION,
  CUSTOMER_APPROVE_TRANSACTION,
  TRANSACTION_COMPLETE,
  EMPTY,
} from '../types'

import Approval from './Approval'
import Await from './Await'
import Complete from './Complete'
import Empty from './Empty'
import Info from './Info'
import Select from './Select'
import Terms from './Terms'

const Handshake = ({
  action,
  customer,
  genericItem,
  handshakes,
  item,
  isReturnTransaction,
  isUser,
  transaction,
  user,
  dismiss,
  setProps,
  showHandshakeInfo,
  links,
}) => {
  const [isLoading, setLoading] = useState(false)
  const [hasSeenInfo, setSeenInfo] = useState(Boolean(!showHandshakeInfo))

  const cancelHandshake = props => {
    logHandshake('Cancel Handshake', props)
    const callback = typeof props?.onFinish === 'function' && props.onFinish
    dismiss(callback)
  }

  useEffect(() => {
    StateMonitor.addBlurListener('Handshake', cancelHandshake)

    return () => {
      StateMonitor.removeBlurListener('Handshake')
    }
  }, [])

  const getProps = () => {
    return {
      action,
      customer,
      genericItem,
      handshakes,
      item,
      isReturnTransaction,
      isUser,
      transaction,
      user,
    }
  }

  const actionDidFinish = props => {
    logHandshake(`Finished ${action}`, getProps())
    if (!props) {
      throw new Error('Action failed to return props')
    }

    if (!hasSeenInfo) {
      setSeenInfo(true)
    }

    logHandshake(`Start ${props.action}`, props)
    setProps(props)
    return true
  }

  const actionDidFail = error => {
    const message = typeof error === 'string' ? error : t('handshakeCancelled')
    logHandshake(`Failed ${action}`, { error: message }, true)

    const onFinish = () => Notices.show(message)
    cancelHandshake({ onFinish })
    return true
  }

  const finishHandshake = props => {
    logHandshake('Finish Handshake', props)
    const callback = typeof props?.onFinish === 'function' && props.onFinish
    dismiss(callback)
  }

  const selectComponent = type => {
    switch (type) {
      case SHOW_INFO:
        return Info

      case SHOW_TERMS:
        return Terms

      case SELECT_HANDSHAKE:
        return Select

      case USER_AWAIT_CUSTOMER:
        return Await

      case CUSTOMER_AWAIT_USER:
        return Await

      case USER_APPROVE_TRANSACTION:
        return Approval

      case CUSTOMER_APPROVE_TRANSACTION:
        return Approval

      case TRANSACTION_COMPLETE:
        return Complete

      case EMPTY:
        return Empty

      default:
        return null
    }
  }

  const renderContent = () => {
    const type = hasSeenInfo ? action : SHOW_INFO
    const Content = selectComponent(type)

    return (
      Boolean(Content) && (
        <Content
          actionDidFinish={actionDidFinish}
          actionDidFail={actionDidFail}
          cancelHandshake={cancelHandshake}
          finishHandshake={finishHandshake}
          isLoading={isLoading}
          setLoading={setLoading}
          showHandshakeInfo={showHandshakeInfo}
          links={links}
          {...getProps()}
        />
      )
    )
  }

  return <>{renderContent()}</>
}

const mapStateToProps = state => {
  return {
    showHandshakeInfo: state.settings.flags.showHandshakeInfo,
    links: state.settings.system?.links,
  }
}
const mergeProps = (stateProps, _, ownProps) => {
  return {
    ...ownProps,
    ...stateProps,
  }
}
export default connect(mapStateToProps, null, mergeProps, {
  forwardRef: true,
})(Handshake)
