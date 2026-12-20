import * as Application from 'expo-application'
import Constants from 'expo-constants'
import React, { Component } from 'react'
import { StyleSheet } from 'react-native'
import { connect } from 'react-redux'

import { Logo, Screen } from '../../components'
import { MESSAGES_STACK } from '../../navigation/routes'
import {
  resetStore,
  setSettings,
  refreshSettings,
  resetSession,
  setSystemSettings,
  setSession,
} from '../../redux'
import { Scripts, startSession } from '../../scripts'
import { Api } from '../../services/api'
import { Language } from '../../services/language'
import { getLaunchNotification } from '../../services/notifications'
import { delay } from '../../utils'

class Launcher extends Component {
  componentDidMount() {
    this.configureApp()
  }

  configureApp = async () => {
    refreshSettings()
    Language.configure()

    await delay(25)
    this.setEnvironment()
    await this.checkVersion()
    await this.getInitialRoute()
    await this.getSystemSettings()
    await this.resumeSession()
  }

  setEnvironment = () => {
    Api.setBaseURL(Constants.expoConfig.extra.apiURL)
    Api.setLocale(Language.getLocale())
  }

  checkVersion = async () => {
    const appVersion = Application.nativeApplicationVersion
    if (
      typeof this.props.previousVersion === 'string' &&
      appVersion > this.props.previousVersion
    ) {
      setSession({ newVersion: appVersion })
      await delay(25)
    }
    if (this.props.previousVersion !== appVersion) {
      setSettings({ version: appVersion })
    }
  }

  getSystemSettings = async () => {
    const response = await Api.get('settings')
    if (response.ok) {
      setSystemSettings(response.data)
      setSession({ hasFetchedSystemSettings: true })
    }
  }

  getInitialRoute = async () => {
    const initialNotification = getLaunchNotification()
    if (initialNotification?.type) {
      setSession({ initialTabRoute: MESSAGES_STACK })
    }
  }

  resumeSession = async () => {
    const { flags, token, storedUser } = this.props

    if (token) {
      Api.setHeader('Authorization', `Bearer ${token}`)
      const response = await Api.get('me')

      if (response.ok || (storedUser && response.status !== 401)) {
        let user = storedUser
        if (response.ok) {
          user = response.data
        }
        Scripts.add(startSession({ flags, token, user }))
        return true
      }
    }

    Api.deleteHeader('Authorization')
    resetStore()
    resetSession()
    setSettings({ configured: true })
    return false
  }

  render() {
    return (
      <Screen name={'Launcher'} style={styles.content}>
        <Logo size={256} />
      </Screen>
    )
  }
}

const mapStateToProps = state => {
  return {
    flags: state.settings.flags,
    locale: state.settings.locale,
    previousVersion: state.settings.version,
    storedUser: state.user,
    token: state.session.token,
  }
}

export default connect(mapStateToProps)(Launcher)

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
})
