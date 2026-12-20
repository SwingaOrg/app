// noinspection SpellCheckingInspection

import { useHeaderHeight } from '@react-navigation/elements'
import React, { useEffect, useState, Component } from 'react'
import { Image, StyleSheet, Linking, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { connect } from 'react-redux'

import { Icon, Screen, Text, Touchable } from '../../components'
import { showInfoModal } from '../../modals'
import { DELETE_ACCOUNT, FACEBOOK_CONNECT, HELP } from '../../navigation/routes'
import { setUser } from '../../redux'
import { Images } from '../../resources'
import { Scripts, navigate, endSession } from '../../scripts'
import { Apple } from '../../services/apple'
import HandshakeButton from '../../services/handshakes/components/HandshakeButton'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { modify, sizes, fonts, Colors } from '../../style'
import { black } from '../../style/colors'
import {
  screenHeight,
  screenPaddingHorizontal,
  screenPaddingVertical,
  tabBarHeight,
} from '../../style/values'
import { LogUtils, adapt, android, iOS } from '../../utils'

const Help = ({ route, apple, user, userHasApple, userHasFacebook, links }) => {
  const headerHeight = useHeaderHeight()
  const { top } = useSafeAreaInsets()
  const [isLoading, setLoading] = useState(false)

  useEffect(() => {
    if (route.params?.facebook) {
      const { error, connected } = route.params.facebook
      if (error) {
        setTimeout(() => {
          showInfoModal({
            title: error.title,
            text: error.message,
            buttonTitle: t('close'),
          })
        }, 1000)
      } else if (connected) {
        setTimeout(() => {
          showInfoModal({
            title: t('facebookConnectedTitle'),
            text: t('facebookConnectedText'),
            buttonTitle: t('close'),
          })
        }, 1000)
      }
    }
  }, [route])

  const connectFacebookAccount = () => {
    Scripts.add(navigate(FACEBOOK_CONNECT, { action: 'connect', origin: HELP }))
  }

  const connectAppleAccount = async () => {
    if (isLoading) {
      return
    }

    setLoading(true)
    const response = await Apple.connect(apple)
    setLoading(false)

    if (response.ok) {
      setUser({ appleUser: response.data.appleUser })
      setTimeout(() => {
        showInfoModal({
          title: t('appleConnectedTitle'),
          text: t('appleConnectedText'),
          buttonTitle: t('close'),
        })
      }, 500)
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

  const openMailApp = async url => {
    // canOpenUrl doesn't work as intended with mailto: on Android
    if (iOS) {
      try {
        const canOpen = await Linking.canOpenURL(url)
        if (!canOpen) {
          throw new Error('Kan inte öppna URL')
        }
      } catch (error) {
        LogUtils.error('Failed to open URL', error)
        Notices.show(t('failedToOpenMailApp'))
        return
      }
    }

    return Linking.openURL(url)
  }

  const helpUrl = links?.helpUrl?.link || 'http://swingabazaar.se/help'
  const termsUrl = links?.termsUrl?.link || 'http://swingabazaar.se/villkor/'
  const contactMail = links?.contactMail?.link || 'mailto:hej@swinga.coop'
  const swingaLeaderUrl = 'https://www.swinga.coop/leadernärheten'

  return (
    <>
      <Screen
        scrolling
        name="Help"
        style={[
          styles.content,
          {
            paddingTop: screenPaddingVertical + headerHeight,
            minHeight: screenHeight - tabBarHeight - (android ? top : 0),
          },
        ]}
      >
        <Text style={styles.title}>{t('helpTitle')}</Text>
        <Text style={styles.description}>{t('helpText')}</Text>
        <View style={styles.listContainer}>
          <HelpItem
            title={t('helpHowItWorks')}
            iconName="info"
            onPress={() => Linking.openURL(helpUrl)}
          />
          <HelpItem
            title={t('helpContactTeam')}
            iconName="chat-bubble"
            onPress={() => openMailApp(contactMail)}
          />
          <View style={styles.listSeparator} />

          {!userHasFacebook && (
            <HelpItem
              title={t('helpConnectFacebook')}
              onPress={connectFacebookAccount}
              icon={
                <View
                  style={{
                    width: modify(24),
                    height: modify(24),
                    padding: modify(2),
                  }}
                >
                  <Image
                    source={Images.facebookLogoBlack}
                    style={{ width: '100%', height: '100%' }}
                  />
                </View>
              }
            />
          )}

          {Apple.isSupported && !userHasApple && (
            <HelpItem
              title={t('helpConnectApple')}
              iconName={'link'}
              onPress={connectAppleAccount}
            />
          )}

          <HelpItem
            title={t('helpSignOut')}
            iconName={'exit-to-app'}
            onPress={() => Scripts.add(endSession())}
          />
          <View style={styles.listSeparator} />
          <HelpItem
            title={t('helpTermsAndPolicy')}
            iconName="check-box"
            onPress={() => {
              Linking.openURL(termsUrl)
            }}
          />
          <HelpItem
            title={t('helpCloseAccount')}
            iconName={'close'}
            onPress={() => Scripts.add(navigate(DELETE_ACCOUNT))}
          />
        </View>
        <View style={styles.supportContainer}>
          <Text>{t('helpExceptionalSupport')}</Text>
          <Image
            source={require('../../resources/images/närheten_leader_eu_vit_ram_2023.png')}
            style={styles.leaderSupportImage}
            resizeMode={'contain'}
          />
          <Text>{t('helpReadMore')}</Text>
          <Text
            style={styles.link}
            onPress={() => Linking.openURL(swingaLeaderUrl)}
          >
            {swingaLeaderUrl}
          </Text>
        </View>
      </Screen>
      <HandshakeButton />
    </>
  )
}

const mapStateToProps = state => {
  return {
    apple: state.session.apple,
    user: state.user,
    userHasApple: Boolean(state.user.appleUser),
    userHasFacebook: Boolean(state.user.facebookUser),
    links: state.settings.system?.links,
  }
}

export default connect(mapStateToProps)(Help)

class HelpItem extends Component {
  render() {
    return (
      <Touchable onPress={this.props.onPress}>
        <View style={styles.optionContainer}>
          {this.props.icon || (
            <Icon name={this.props.iconName} size={modify(24)} color={black} />
          )}
          <Text style={styles.optionTitle} numberOfLines={1}>
            {this.props.title}
          </Text>
        </View>
      </Touchable>
    )
  }
}

const styles = StyleSheet.create({
  container: {
    //
  },
  content: {
    paddingHorizontal: screenPaddingHorizontal,
  },
  title: {
    ...fonts.h1,
    marginTop: 0,
  },
  description: {
    ...fonts.body2,
    marginTop: sizes.S,
  },
  listContainer: {
    marginTop: sizes.XL,
  },
  listSeparator: {
    width: '85%',
    height: 1,
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.25)',
    marginVertical: adapt(10),
  },
  optionContainer: {
    flexDirection: 'row',
    padding: adapt(10),
  },
  optionTitle: {
    marginLeft: sizes.M,
  },

  link: {
    color: Colors.darkTeal,
    textDecorationLine: 'underline',
  },
  supportContainer: {
    paddingTop: 25,
    paddingBottom: 100,
  },
  leaderSupportImage: {
    width: '100%',
    marginVertical: -25,
  },

  deleteAccountText: {
    paddingTop: 20,
    paddingBottom: 75,
  },
  deleteAccountButtons: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
})
