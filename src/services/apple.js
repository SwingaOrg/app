import AppleAuth, {
  AppleAuthRequestOperation,
  AppleAuthRequestScope,
  AppleAuthError,
  AppleAuthCredentialState,
} from '@invertase/react-native-apple-authentication'

import { setSession } from '../redux'
import { LogUtils, debugEnabled } from '../utils'

import { Api } from './api'
import { t } from './language'
import { Notices } from './notices'

const createAppleService = () => {
  const log = (message, params, error) => {
    if (!debugEnabled) {
      return
    }

    LogUtils.display({
      name: 'APPLE',
      preview: message,
      value: params || null,
      important: error === true,
    })
  }

  const requestLogin = async (scopes, session) => {
    try {
      const response = await AppleAuth.performRequest({
        requestedOperation: AppleAuthRequestOperation.LOGIN,
        requestedScopes: scopes,
      })

      // This method must be tested on a real device. On the iOS simulator it always throws an error.
      const credentialState = await AppleAuth.getCredentialStateForUser(
        response.user,
      )
      if (credentialState !== AppleAuthCredentialState.AUTHORIZED) {
        throw { code: AppleAuthError.FAILED }
      }

      log('Login Successful', response)
      const { email, fullName } = response
      let sessionData = {
        ...(email && { email }),
        ...(fullName && { fullName }),
      }

      if (sessionData.email || sessionData.fullName) {
        setSession({ apple: sessionData })
      }

      return {
        ...response,
        email: response.email || session?.email,
        fullName: response.fullName || session?.fullName,
      }
    } catch (error) {
      log('Login Error', error, true)
      if (error?.code === AppleAuthError.CANCELED) {
        Notices.show(t('appleLoginCancelled'))
      } else if (error?.code === AppleAuthError.FAILED) {
        Notices.show(t('appleLoginFailed'))
      } else if (error.code) {
        Notices.showUnknownError()
      }

      return null
    }
  }

  const login = async session => {
    const scopes = [
      AppleAuthRequestScope.EMAIL,
      AppleAuthRequestScope.FULL_NAME,
    ]
    const appleResponse = await requestLogin(scopes, session)

    if (appleResponse) {
      try {
        const response = await Api.post('apple-users', appleResponse)
        if (response.ok) {
          return response
        }

        throw response
      } catch (error) {
        if (error?.status > 0) {
          return {
            ...error,
            modal: {
              title: t('appleErrorTitle'),
              text: error?.data?.errors?.email
                ? [t('appleLoginErrorInUseA'), t('appleLoginErrorInUseB')]
                : t('appleLoginError'),
            },
          }
        }
      }
    }

    return false
  }

  const connect = async session => {
    const appleResponse = await requestLogin([], session)

    if (appleResponse) {
      try {
        const response = await Api.post('me/merge-apple', appleResponse)
        if (response.ok) {
          return response
        }

        throw response
      } catch (error) {
        if (error?.status === 403) {
          return {
            ...error,
            modal: {
              title: t('appleErrorTitle'),
              text: t('appleConnectErrorInUse'),
            },
          }
        } else if (error?.status > 0) {
          return {
            ...error,
            error: {
              title: t('appleErrorTitle'),
              text: t('appleConnectError'),
            },
          }
        }
      }
    }

    return false
  }

  return {
    login,
    connect,
    isSupported: AppleAuth.isSupported,
    Error: AppleAuthError,
  }
}

export const Apple = createAppleService()
