import React, { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet } from 'react-native'
import { AccessToken, LoginManager } from 'react-native-fbsdk-next'
import { connect } from 'react-redux'

import { Screen } from '../../components'
import { Navigation } from '../../navigation'
import { setUser } from '../../redux'
import { Scripts, startSession } from '../../scripts'
import { Api } from '../../services/api'
import { t } from '../../services/language'
import { white, facebook } from '../../style/colors'
import { delay, iOS, android } from '../../utils'

const LOG_TAG = 'Facebook'

const Facebook = ({ route, flags }) => {
  const [action] = useState(route.params.action)
  const [origin] = useState(route.params.origin)

  const returnParams = useCallback(
    params => {
      Navigation.navigate(origin, {
        facebook: params,
      })
    },
    [origin],
  )

  const loginToSwinga = useCallback(
    async fbToken => {
      try {
        const response = await Api.post('facebook-users', { fbToken })
        if (!response.ok) {
          throw response
        }

        const { authToken: token, ...user } = response.data
        Scripts.add(startSession({ token, user, flags }))
        return true
      } catch (error) {
        console.tron.log(`${LOG_TAG} ERROR: loginToSwinga`, error)
        LoginManager.logOut()

        if (error?.status > 0) {
          returnParams({
            error: {
              title: t('facebookErrorTitle'),
              message: error?.data?.errors?.email
                ? [t('facebookLoginErrorInUseA'), t('facebookLoginErrorInUseB')]
                : t('facebookLoginError'),
            },
          })
        } else {
          returnParams()
        }
        return false
      }
    },
    [returnParams, flags],
  )

  const connectAccounts = useCallback(
    async fbToken => {
      try {
        const response = await Api.post('me/merge-facebook', { fbToken })
        if (!response.ok) {
          throw response
        }

        const { facebookUser, images } = response.data
        if (!facebookUser) {
          throw response
        }

        setUser({ facebookUser, images })
        returnParams({
          connected: true,
        })

        return true
      } catch (error) {
        console.tron.log(`${LOG_TAG} ERROR: connectAccounts`, error)
        LoginManager.logOut()

        if (error?.status === 403) {
          returnParams({
            error: {
              title: t('facebookErrorTitle'),
              message: t('facebookConnectErrorInUse'),
            },
          })
        } else if (error?.status > 0) {
          returnParams({
            error: {
              title: t('facebookErrorTitle'),
              message: t('facebookConnectError'),
            },
          })
        }
      }
      return false
    },
    [returnParams],
  )

  const finishedLogin = useCallback(async () => {
    try {
      const tokenData = await AccessToken.getCurrentAccessToken()
      const { accessToken: fbToken } = tokenData
      if (typeof fbToken !== 'string') {
        throw new Error('Error retrieving token')
      }

      if (action === 'connect') {
        connectAccounts(fbToken)
      } else {
        loginToSwinga(fbToken)
      }

      return true
    } catch (error) {
      console.tron.log(`${LOG_TAG} ERROR: onFinishedLogin`, error)

      LoginManager.logOut()
      returnParams({
        error: {
          title: t('facebookErrorTitle'),
          message: t('facebookErrorText'),
        },
      })
      return false
    }
  }, [action, connectAccounts, loginToSwinga, returnParams])

  const loginToFacebook = useCallback(async () => {
    try {
      if (android) {
        await delay(300)
      }

      LoginManager.setLoginBehavior('native_only')
      const login = await LoginManager.logInWithPermissions([
        'public_profile',
        'email',
      ])
      if (login.isCancelled) {
        throw new Error('cancelled')
      } else {
        finishedLogin()
      }
      return true
    } catch (error) {
      console.tron.log(`${LOG_TAG} ERROR: loginToFacebook`, error)
      if (error === 'cancelled' || error?.message === 'cancelled') {
        returnParams()
      } else {
        returnParams({
          error: {
            title: t('facebookErrorTitle'),
            message: t('facebookErrorText'),
          },
        })
      }
      return false
    }
  }, [finishedLogin, returnParams])

  useEffect(() => {
    if (!action) {
      throw new Error('Missing action parameter')
    }
    if (!origin) {
      throw new Error('Missing origin parameter')
    }

    loginToFacebook()
  }, [action, origin, loginToFacebook])

  return (
    <Screen name={'Facebook'} style={styles.content}>
      {iOS && <ActivityIndicator size="large" color={white} />}
    </Screen>
  )
}

const mapStateToProps = state => {
  return {
    flags: state.settings.flags,
  }
}

export default connect(mapStateToProps)(Facebook)

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: facebook,
  },
})
