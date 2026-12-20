import { AppleButton } from '@invertase/react-native-apple-authentication'
import { useHeaderHeight } from '@react-navigation/elements'
import React, { useEffect, useRef, useState } from 'react'
import { Linking, StyleSheet, View } from 'react-native'
import { connect } from 'react-redux'

import { Button, Indicator, Input, Screen, Text, Icon } from '../../components'
import { showInfoModal } from '../../modals'
import { FACEBOOK_LOGIN, LOGIN } from '../../navigation/routes'
import { setSettings } from '../../redux'
import { Scripts, startSession, navigate } from '../../scripts'
import { Api } from '../../services/api'
import { Apple } from '../../services/apple'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { sizes } from '../../style'
import { facebook } from '../../style/colors'
import {
  screenPaddingHorizontal,
  screenPaddingVertical,
  buttonHeight,
} from '../../style/values'
import { delay, adapt } from '../../utils'

import ForgotPassword from './components/ForgotPassword'

const Login = ({ route, apple, previousEmail, links }) => {
  const headerHeight = useHeaderHeight()
  const [isLoading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState(previousEmail || '')
  const [password, setPassword] = useState('')

  const [showForgotPassword, setShowForgotPassword] = useState(false)

  const [errors, setErrors] = useState({
    email: null,
    password: null,
  })

  const inputEmail = useRef()
  const inputPassword = useRef()

  useEffect(() => {
    if (route.params?.facebook?.error) {
      setTimeout(() => {
        showInfoModal({
          title: route.params.facebook.error.title,
          text: route.params.facebook.error.message,
          buttonTitle: t('close'),
        })
      }, 1000)
    }
  }, [route])

  useEffect(() => {
    if (email.length > 0) {
      setErrors({ email: null })
    }
    if (password.length > 0) {
      setErrors({ password: null })
    }
  }, [email, password])

  const validate = () => {
    if (email && password) {
      return true
    }

    setErrors(prev => ({
      ...prev,
      email: !email && t('emailMissing'),
      password: !password && t('passwordMissing'),
    }))
    return false
  }

  const login = async () => {
    inputEmail.current.blur()
    inputPassword.current.blur()

    if (isLoading || !validate()) {
      return
    }

    setLoading(true)
    await delay(200)
    const response = await Api.post('auth', { email, password })
    setLoading(false)

    try {
      if (response.ok) {
        const { authToken: token, ...user } = response.data
        setSettings({ email })
        Scripts.add(startSession({ token, user }))
      } else {
        if (response.status === 401) {
          setErrors(prev => ({
            ...prev,
            email: ' ',
            password: t('wrongCredentials'),
          }))
        } else if (response.status === 403) {
          showInfoModal({
            title: t('areYouACompany'),
            text: [
              `${t('companyEmailInUse')}:`,
              'https://admin.swinga.coop',
              t('companyUseDifferentEmail'),
            ],
            buttonTitle: t('okUnderstood'),
          })
        } else if (response.status > 0) {
          Notices.showUnknownError()
        }
      }
    } catch {
      Notices.showUnknownError()
    }
  }

  const loginWithFacebook = () => {
    Scripts.add(navigate(FACEBOOK_LOGIN, { action: 'login', origin: LOGIN }))
  }

  const loginWithApple = async () => {
    if (isLoading) {
      return
    }

    setLoading(true)
    const response = await Apple.login(apple)
    setLoading(false)

    if (response.ok) {
      const { authToken: token, ...user } = response.data
      Scripts.add(startSession({ token, user }))
    } else if (response?.modal) {
      setTimeout(() => {
        showInfoModal({
          ...response.modal,
          buttonTitle: t('close'),
        })
      }, 500)
    } else if (response.status > 0) {
      Notices.showUnknownError()
    }
  }

  const renderPasswordIcon = () => {
    return showPassword ? (
      <Icon
        name={'visibility-off'}
        color={'gray'}
        onPress={() => setShowPassword(false)}
        style={styles.icon}
      />
    ) : (
      <Icon
        name={'visibility'}
        color={'gray'}
        onPress={() => setShowPassword(true)}
        style={styles.icon}
      />
    )
  }

  const helpMail = links?.helpMail?.link || 'mailto:hjalp@swingabazaar.se'

  return (
    <Screen
      scrolling
      name="Login"
      safeArea="border"
      bounces={false}
      style={[
        styles.content,
        { paddingTop: headerHeight + screenPaddingVertical },
      ]}
    >
      <View style={styles.titleContainer}>
        <Text h1 style={styles.title}>
          {t('signIn')}
        </Text>
        <Indicator loading={isLoading} />
      </View>
      <View style={styles.formContainer}>
        <Input
          ref={inputEmail}
          value={email}
          placeholder={t('email')}
          onChangeText={setEmail}
          onSubmitEditing={() => inputPassword?.current.focus()}
          autoCapitalize={'none'}
          keyboardType={'email-address'}
          textContentType={'emailAddress'}
          returnKeyType={'next'}
          error={errors?.email}
        />
        <Input
          ref={inputPassword}
          value={password}
          placeholder={t('password')}
          onChangeText={setPassword}
          onSubmitEditing={login}
          returnKeyType={'done'}
          iconRight={renderPasswordIcon()}
          secureTextEntry={!showPassword}
          textContentType={'password'}
          error={errors?.password}
        />
      </View>
      <View style={styles.submitContainer}>
        <Button
          title={t('signIn')}
          style={styles.submitButton}
          onPress={login}
        />
        <View style={styles.helpContainer}>
          <Text body2>
            {`${t('doYouNeedHelp')} `}
            <Text
              body2
              uppercase
              style={styles.helpButton}
              onPress={() => Linking.openURL(helpMail)}
            >
              {t('contactUs')}
            </Text>
          </Text>
        </View>
      </View>

      <View style={styles.submitContainer}>
        <View style={styles.helpContainer}>
          {
            <Text body2>
              {t('forgotPassword')}
              <Text
                body2
                uppercase
                style={styles.helpButton}
                onPress={() => setShowForgotPassword(true)}
              >
                {t('resetPassword')}
              </Text>
            </Text>
          }
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.footerContent}>
          <View style={styles.buttonsContainer}>
            <Button
              color={facebook}
              title={t('continueWithFacebook')}
              onPress={loginWithFacebook}
            />
            {Apple.isSupported && (
              <AppleButton
                buttonStyle={AppleButton.Style.BLACK}
                buttonType={AppleButton.Type.CONTINUE}
                cornerRadius={buttonHeight / 2}
                style={styles.appleButton}
                onPress={loginWithApple}
              />
            )}
          </View>
        </View>
      </View>

      {showForgotPassword && (
        <ForgotPassword
          inEmail={email}
          isVisible={showForgotPassword}
          onClose={() => setShowForgotPassword(false)}
        />
      )}
    </Screen>
  )
}

const mapStateToProps = state => {
  return {
    apple: state.session.apple,
    previousEmail: state.settings.email,
    links: state.settings.system?.links,
  }
}

export default connect(mapStateToProps)(Login)

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: screenPaddingHorizontal,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    marginRight: sizes.M,
  },
  form: {
    marginTop: sizes.M,
    marginBottom: sizes.M,
    flex: 0,
  },
  submitContainer: {
    //
  },
  submitButton: {
    alignSelf: 'flex-end',
  },
  appleButton: {
    width: 'auto',
    height: adapt(44),
    marginTop: sizes.S,
  },
  helpContainer: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: sizes.M,
    alignSelf: 'flex-end',
  },
  helpButton: {
    fontWeight: 'bold',
  },
  footer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  footerContent: {
    flexDirection: 'row',
    width: '100%',
    paddingVertical: 8,
    justifyContent: 'center',
  },
  buttonsContainer: {
    justifyContent: 'center',
  },
  icon: {
    marginLeft: sizes.S,
    marginRight: sizes.M,
  },
})
