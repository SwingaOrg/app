import React, { useEffect, useReducer, useRef } from 'react'
import { StyleSheet, View } from 'react-native'
import { connect } from 'react-redux'

import { Api } from '../services/api'
import { t } from '../services/language'
import { sizes } from '../style'
import { white } from '../style/colors'
import {
  cardPaddingHorizontal,
  cardPaddingVertical,
  portraitWidth,
} from '../style/values'
import { adapt, matches } from '../utils'

import { CheckBox } from './CheckBox'
import FadingModal from './FadingModal'
import Html from './Html'
import { ModalActions } from './ModalActions'
import PopUpView from './PopUpView'
import { Text } from './Text'

const UserModal = ({
  blockUserText,
  onChange,
  onDisappear,
  user,
  ...props
}) => {
  const [state, dispatchAction] = useReducer(reduceState, initialState)
  const dispatch = (type, payload) => dispatchAction({ type, payload })
  const setVisible = (key, value) => dispatch('CONTENT_VISIBLE', { key, value })

  const changes = useRef([])

  const isBlocked = !!state.user?.blocked
  const userName =
    state.user?.displayName ||
    state.user?.companyName ||
    state.user?.firstname ||
    'Okänd'

  const addChange = status => {
    if (!status || !user) {
      return
    }

    changes.current?.splice(0, undefined, { status, user })
  }

  const handleDisappear = () => {
    onDisappear?.call(this)
    onChange?.call(this, [...changes.current])
    changes.current = []
    dispatch('UNMOUNT')
  }

  const handleDismiss = () => {
    dispatch('DISMISS')
  }

  const handleReport = () => {
    addChange('report')
    handleDismiss()
  }

  const selectErrorMessage = () => {
    const action = t(
      `actions.${isBlocked ? 'unblock' : 'block'}`,
    ).toLocaleLowerCase()
    return t('blocking.failureDescription', { action, user: userName })
  }

  const toggleBlocked = async block => {
    if (state.loading) {
      return
    }

    dispatch('LOADING')
    const data = { userId: user?.id }
    const request = block
      ? async () => Api.post('me/block', data)
      : async () => Api.delete('me/block', undefined, { data })
    const response = await request()

    if (response.ok) {
      addChange(block ? 'blocked' : 'unblocked')
      dispatch(block ? 'FOLLOW_UP' : 'DISMISS')
    } else {
      dispatch('ERROR', response.data)
    }
  }

  useEffect(() => {
    if (user) {
      dispatch('MOUNT', user)
    }
  }, [user])

  useEffect(() => {
    if (!state.showError && !state.showFollowUp && !state.showUser) {
      dispatch('HIDE')
    }
  }, [state.showError, state.showFollowUp, state.showUser])

  return (
    <FadingModal
      dismissOnPress={!state.loading}
      onDismiss={handleDismiss}
      onDisappear={handleDisappear}
      visible={state.showModal}
      {...props}
    >
      {state.mounted && (
        <>
          <PopUpView
            onAppear={() => setVisible('block', true)}
            onDisappear={() => setVisible('block', false)}
            visible={state.showUser}
            style={styles.container}
          >
            <View style={styles.content}>
              <Text h2 style={styles.title}>
                {isBlocked
                  ? t('blocking.questionUnblock', { user: userName })
                  : t('blocking.questionBlock', { user: userName })}
              </Text>
              <Text body2 style={styles.blockingHeading}>
                {blockUserText?.heading || t('blocking.blockTitle')}
              </Text>
              <Html
                contentWidth={
                  portraitWidth - sizes.XXL * 2 - cardPaddingHorizontal * 2
                }
                html={blockUserText?.body || t('blocking.blockDescription')}
              />
              <CheckBox
                checked={state.accepted}
                onPress={() => dispatch('ACCEPT', !state.accepted)}
                title={
                  isBlocked
                    ? t('blocking.confirmUnblock', { user: userName })
                    : t('blocking.confirmBlock', { user: userName })
                }
                style={styles.checkbox}
              />
            </View>
            <ModalActions
              acceptTitle={
                isBlocked ? t('actions.unblock') : t('actions.block')
              }
              disabled={!state.accepted}
              onAccept={() => toggleBlocked(!isBlocked)}
              onDismiss={handleDismiss}
            />
          </PopUpView>

          <PopUpView
            onAppear={() => setVisible('followUp', true)}
            onDisappear={() => setVisible('followUp', false)}
            visible={state.showFollowUp && !state.blockVisible}
            style={styles.container}
          >
            <View style={styles.content}>
              <Text h2 style={styles.title}>
                {t('blocking.questionComplaint')}
              </Text>
              <Text body1 style={styles.description}>
                {t('blocking.complaintDescription')}
              </Text>
            </View>
            <ModalActions
              acceptTitle={t('confirm.yesPlease')}
              dismissTitle={t('confirm.no')}
              onAccept={handleReport}
              onDismiss={handleDismiss}
            />
          </PopUpView>

          <PopUpView
            onAppear={() => setVisible('error', true)}
            onDisappear={() => setVisible('error', false)}
            style={styles.container}
            visible={state.showError && !state.blockVisible}
          >
            <View style={styles.content}>
              <Text h2 style={styles.title}>
                {t('errors.default')}
              </Text>
              <Text body1 style={styles.description}>
                {selectErrorMessage()}
              </Text>
            </View>
            <ModalActions dismissTitle={t('ok')} onDismiss={handleDismiss} />
          </PopUpView>
        </>
      )}
    </FadingModal>
  )
}

const initialState = {
  accepted: false,
  actions: [],
  blockVisible: false,
  error: null,
  errorVisible: false,
  followUpVisible: false,
  loading: false,
  mounted: false,
  showModal: false,
  showError: false,
  showFollowUp: false,
  showUser: false,
  user: null,
}

const reduceState = (state, action) => {
  switch (action.type) {
    case 'ACCEPT':
      return {
        ...state,
        accepted: !!action.payload,
      }
    case 'CONTENT_VISIBLE':
      const key = `${action.payload.key}Visible`
      if (!state.hasOwnProperty(key)) {
        return state
      }

      const newState = {
        ...state,
        [key]: !!action.payload.value,
      }
      return !matches(state, newState) ? newState : state
    case 'DISMISS':
      return {
        ...state,
        showError: false,
        showFollowUp: false,
        showUser: false,
      }
    case 'ERROR':
      return {
        ...state,
        error: action.payload,
        loading: false,
        showError: true,
        showUser: false,
      }
    case 'FOLLOW_UP':
      return {
        ...state,
        loading: false,
        showUser: false,
        showFollowUp: true,
      }
    case 'HIDE':
      return {
        ...state,
        showModal: false,
      }
    case 'LOADING':
      return {
        ...state,
        loading: true,
      }
    case 'MOUNT':
      return {
        ...initialState,
        mounted: true,
        showModal: true,
        showUser: true,
        user: action.payload,
      }
    case 'UNMOUNT':
      return {
        ...initialState,
      }
    default:
      throw new Error('Unsupported type')
  }
}

const mapStateToProps = state => {
  return {
    blockUserText: state.settings.system?.texts?.find(
      text => text.code === 'BLOCK_USER',
    ),
  }
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: white,
    paddingHorizontal: 0,
    marginHorizontal: sizes.XXL,
    borderRadius: 8,
  },
  content: {
    paddingTop: cardPaddingVertical,
    paddingHorizontal: cardPaddingHorizontal,
    paddingBottom: cardPaddingVertical,
  },
  title: {
    marginBottom: sizes.L,
  },
  userContainer: {
    flexDirection: 'row',
    marginBottom: sizes.XL,
  },
  userAvatar: {
    marginRight: adapt(12),
  },
  userTitle: {
    flex: 1,
    marginTop: sizes.S,
  },
  userName: {
    fontWeight: 'bold',
  },
  blockingHeading: {
    fontWeight: 'bold',
  },
  blockingDescription: {
    marginBottom: sizes.M,
  },
  checkbox: {
    marginBottom: 0,
    marginTop: sizes.M,
  },
})

export default connect(mapStateToProps)(UserModal)
