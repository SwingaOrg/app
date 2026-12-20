import { useHeaderHeight } from '@react-navigation/elements'
import React, { useEffect, useRef, useState } from 'react'
import { Linking, StyleSheet, View } from 'react-native'
import { connect } from 'react-redux'

import {
  Button,
  Screen,
  Text,
  Indicator,
  Input,
  CheckBox,
} from '../../components'
import { showInfoModal } from '../../modals'
import { setSettings } from '../../redux'
import { Scripts, startSession } from '../../scripts'
import { Api } from '../../services/api'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { Size, sizes } from '../../style'
import {
  screenPaddingVertical,
  screenPaddingHorizontal,
} from '../../style/values'
import { isValidName, isValidEmail, iPhoneX, delay, adapt } from '../../utils'

const Register = ({ links, texts }) => {
  const headerHeight = useHeaderHeight()
  const [firstname, setFirstName] = useState('')
  const [isLoading, setLoading] = useState(false)
  const [lastname, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [checked, setChecked] = useState(false)
  const [formErrors, setFormErrors] = useState({
    firstname: null,
    lastname: null,
    email: null,
    password: null,
    checked: null,
  })

  const inputFirstName = useRef()
  const inputLastName = useRef()
  const inputEmail = useRef()
  const inputPassword = useRef()

  const setError = error => {
    setFormErrors(prev => ({
      ...prev,
      ...error,
    }))
  }

  const validate = () => {
    const errors = {
      firstname: !isValidName(firstname.trim()) && t('nameInvalid'),
      lastname: !isValidName(lastname.trim()) && t('nameInvalid'),
      email: isValidEmail(email) === false && t('emailInvalid'),
      password: (!password || password.length < 4) && t('passwordTooShort'),
      checked: !checked && t('termsRequired'),
    }

    setFormErrors(errors)

    return (
      !errors.firstname &&
      !errors.lastname &&
      !errors.email &&
      !errors.password &&
      !errors.checked
    )
  }

  const register = async () => {
    inputFirstName.current.blur()
    inputLastName.current.blur()
    inputEmail.current.blur()
    inputPassword.current.blur()

    if (isLoading || !validate()) {
      return
    }

    const payload = {
      firstname: firstname.trim(),
      lastname: lastname.trim(),
      email: email.trim(),
      password: password.trim(),
      passwordConfirmation: password.trim(),
      termApprovals: [],
      zipcode: '',
      preferedDistance: 'radius',
    }

    setLoading(true)
    await delay(200)
    const response = await Api.post('users', payload)
    setLoading(false)

    if (response.ok) {
      const { authToken: token, ...user } = response.data
      setSettings({ email: payload.email })
      Scripts.add(startSession({ token, user }))
    } else if (response.status > 0) {
      const errorData = response.data?.errors
      if (errorData && (errorData.email || errorData.password)) {
        setError({
          email: errorData.email && t('registration.emailInUse'),
          password: errorData.password && t('registraiton.passwordInvalid'),
        })
      } else {
        Notices.showUnknownError()
      }
    }
  }

  const helpMail = links?.helpMail?.link || 'mailto:hjalp@swingabazaar.se'

  const showText = text => {
    showInfoModal({
      title: text.heading,
      text: text.body,
      buttonTitle: t('okMessageRead'),
      tagsStyles: {
        p: {
          fontSize: adapt(14),
          marginBottom: sizes.M,
        },
      },
    })
  }

  const textsNeedsApproval = texts.filter(text => {
    return text.needsApproval
  })

  const Label = (
    <Text style={styles.terms}>
      {`${t('approveOfSwingas')} `}
      {textsNeedsApproval.map((text, index) => {
        return index === 0 ? (
          <Text
            onPress={() => showText(text)}
            key={text.id}
            style={styles.link}
          >
            {text.heading}
          </Text>
        ) : (
          <Text key={text.id}>
            {index < textsNeedsApproval.length - 1 ? ', ' : ` ${t('and')} `}
            <Text
              key={text.id}
              onPress={() => showText(text)}
              style={styles.link}
            >
              {text.heading}
            </Text>
          </Text>
        )
      })}
    </Text>
  )

  useEffect(() => {
    if (firstname.length > 0) {
      setError({ firstname: null })
    }
    if (lastname.length > 0) {
      setError({ lastname: null })
    }
    if (email.length > 0) {
      setError({ email: null })
    }
    if (password.length > 0) {
      setError({ password: null })
    }
    if (checked) {
      setError({ checked: null })
    }
  }, [firstname, lastname, email, password, checked])

  return (
    <Screen
      scrolling
      name="Register"
      safeArea="border"
      bounces={false}
      style={[
        styles.content,
        { paddingTop: screenPaddingVertical + headerHeight },
      ]}
    >
      <View style={styles.titleContainer}>
        <Text h1 style={styles.title}>
          {t('register')}
        </Text>
        <Indicator loading={isLoading} />
      </View>
      <View style={styles.formContainer}>
        <Input
          ref={inputFirstName}
          value={firstname}
          placeholder={t('firstName')}
          onChangeText={setFirstName}
          onSubmitEditing={() => inputLastName?.current.focus()}
          autoCapitalize={'sentences'}
          returnKeyType={'next'}
          textContentType={'givenName'}
          error={formErrors?.firstname}
          style={styles.input}
        />
        <Input
          ref={inputLastName}
          value={lastname}
          placeholder={t('lastName')}
          onChangeText={setLastName}
          onSubmitEditing={() => inputEmail?.current.focus()}
          autoCapitalize={'sentences'}
          returnKeyType={'next'}
          textContentType={'familyName'}
          error={formErrors?.lastname}
          style={styles.input}
        />
        <Input
          ref={inputEmail}
          value={email}
          placeholder={t('email')}
          onChangeText={setEmail}
          onSubmitEditing={() => inputPassword?.current.focus()}
          autoCapitalize={'none'}
          returnKeyType={'next'}
          keyboardType={'email-address'}
          textContentType={'emailAddress'}
          error={formErrors?.email}
          style={styles.input}
        />
        <Input
          ref={inputPassword}
          value={password}
          placeholder={t('password')}
          onChangeText={setPassword}
          onSubmitEditing={() => inputPassword?.current.blur()}
          secureTextEntry={true}
          returnKeyType={'done'}
          textContentType={'password'}
          error={formErrors?.password}
          style={styles.input}
        />
        <View style={styles.checkboxContainer}>
          <CheckBox
            labelComponent={Label}
            checked={checked}
            onPress={() => setChecked(!checked)}
            style={styles.checkbox}
            error={formErrors?.checked}
          />
        </View>
      </View>
      <View style={styles.submitContainer}>
        <Button
          disabled={!firstname || !lastname || !email || !password || !checked}
          onPress={register}
          style={styles.submitButton}
          title={t('register')}
        />
        <View style={styles.helpContainer}>
          <Text body2>
            {`${t('doYouNeedHelp')} `}
            <Text
              body2
              uppercase
              onPress={() => Linking.openURL(helpMail)}
              style={styles.helpButton}
            >
              {t('contactUs')}
            </Text>
          </Text>
        </View>
      </View>
    </Screen>
  )
}

const mapStateToProps = state => {
  return {
    links: state.settings.system?.links,
    texts: state.settings.system?.texts,
  }
}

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
    marginRight: Size.M,
  },
  form: {
    flex: 0,
    marginTop: Size.M,
    marginBottom: Size.M,
  },
  input: {
    marginBottom: 8,
  },
  checkboxContainer: {
    flexDirection: 'row',
    marginBottom: sizes.M,
  },
  checkbox: {
    flex: 1,
  },
  submitContainer: {
    marginBottom: 24,
  },
  submitButton: {
    alignSelf: 'flex-end',
  },
  helpContainer: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Size.M,
    alignSelf: 'flex-end',
  },
  helpButton: {
    fontWeight: 'bold',
  },
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: iPhoneX ? 34 : screenPaddingVertical,
  },
  terms: {
    flex: 1,
    fontSize: adapt(14),
    marginLeft: sizes.S,
  },
  link: {
    fontSize: adapt(14),
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
})

export default connect(mapStateToProps)(Register)
