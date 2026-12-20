import { AppleButton } from '@invertase/react-native-apple-authentication'
import React, { useEffect, useLayoutEffect, useState } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import { useReducedMotion, useSharedValue } from 'react-native-reanimated'
import { Carousel, Pagination } from 'react-native-reanimated-carousel'
import { connect } from 'react-redux'

import { Button, HeaderButton, Screen } from '../../components'
import { showInfoModal } from '../../modals'
import {
  LOGIN,
  FACEBOOK_LOGIN,
  REGISTER,
  WELCOME,
} from '../../navigation/routes'
import { setSession } from '../../redux'
import { Images } from '../../resources'
import { Scripts, navigate, startSession } from '../../scripts'
import { Apple } from '../../services/apple'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { modify } from '../../style'
import { facebook, primary } from '../../style/colors'
import {
  barHeight,
  buttonHeight,
  safeAreaBottom,
  screenPaddingHorizontal,
  screenPaddingVertical,
} from '../../style/values'
import { iPhoneX, adapt } from '../../utils'

import SlideshowView, { slideshowViewHeight } from './components/SlideshowView'
import UseAdminToolDisclaimer from './components/UseAdminToolDisclaimer'

const Welcome = ({ navigation, route, apple, unreadMessage, links }) => {
  const [isLoading, setLoading] = useState(false)
  const { width: windowWidth } = useWindowDimensions()
  const reducedMotion = useReducedMotion()
  const progress = useSharedValue(0)

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <HeaderButton
          white
          title={t('signIn')}
          onPress={() => Scripts.add(navigate(LOGIN))}
        />
      ),
      headerBackButtonDisplayMode: 'minimal',
    })
  }, [navigation])

  useEffect(() => {
    if (unreadMessage) {
      setTimeout(() => {
        showInfoModal({
          title: unreadMessage?.title || t('information'),
          text: unreadMessage?.message?.split('\\n') || t('messageMissing'),
          onDismiss: () => {
            setSession({ lastReadSystemMessage: unreadMessage?.id })
          },
          buttonTitle: t('okUnderstood'),
        })
      }, 1000)
    }
  }, [unreadMessage])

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

  const bgImage = Images.screen.welcome.background

  const slides = [
    {
      key: 'a',
      title: t('welcomeSlideATitle'),
      text: t('welcomeSlideAText'),
    },
    {
      key: 'b',
      title: t('welcomeSlideBTitle'),
      text: t('welcomeSlideBText'),
    },
    {
      key: 'c',
      title: t('welcomeSlideCTitle'),
      text: t('welcomeSlideCText'),
    },
  ]

  const loginWithFacebook = () => {
    Scripts.add(navigate(FACEBOOK_LOGIN, { action: 'login', origin: WELCOME }))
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

  return (
    <Screen name={'Welcome'} background={bgImage}>
      <View style={styles.swiperContainer}>
        <Carousel
          data={slides}
          keyExtractor={item => item.key}
          loop={true}
          autoplay={!reducedMotion}
          autoplayInterval={5000}
          animation={{ type: 'spring', duration: 400, dampingRatio: 1 }}
          progress={progress}
          style={[styles.swiper, { width: windowWidth }]}
          renderItem={({ item }) => (
            <SlideshowView slideTitle={item.title} slideText={item.text} />
          )}
        />
        <Pagination
          count={slides.length}
          progress={progress}
          containerStyle={styles.swiperPagination}
          dotStyle={dotStyle}
          activeDotStyle={activeDotStyle}
        />
      </View>

      <View style={styles.bottomContainer}>
        <View style={styles.bottomContent}>
          <View style={styles.buttonsContainer}>
            <Button
              color={facebook}
              title={t('continueWithFacebook')}
              onPress={loginWithFacebook}
              style={styles.facebookButton}
            />
            {Apple.isSupported && (
              <AppleButton
                buttonStyle={AppleButton.Style.WHITE}
                buttonType={AppleButton.Type.CONTINUE}
                cornerRadius={buttonHeight / 2}
                style={styles.appleButton}
                onPress={loginWithApple}
              />
            )}
            <Button
              white
              title={t('registerEmail')}
              style={styles.button}
              onPress={() => Scripts.add(navigate(REGISTER))}
            />
          </View>
        </View>
      </View>
      <UseAdminToolDisclaimer style={styles.disclaimer} />
    </Screen>
  )
}

const mapStateToProps = state => {
  const messages = state.settings.system?.messages
  const lastMessage = messages?.length > 0 && messages[messages.length - 1]
  const lastReadId = state.session.lastReadSystemMessage

  return {
    apple: state.session.apple,
    unreadMessage: lastMessage?.id !== lastReadId && lastMessage,
    links: state.settings.system?.links,
  }
}

export default connect(mapStateToProps)(Welcome)

const paginationHeight = barHeight
const totalHeight = slideshowViewHeight + paginationHeight

const dotSize = modify(12)

const dotStyle = {
  backgroundColor: 'gray',
  width: dotSize,
  height: dotSize,
  borderRadius: dotSize / 2,
}

const activeDotStyle = {
  backgroundColor: primary,
}

const styles = StyleSheet.create({
  swiperContainer: {
    height: totalHeight,
    width: '100%',
  },
  swiper: {
    height: slideshowViewHeight,
  },
  swiperPagination: {
    height: paginationHeight,
    alignItems: 'center',
    justifyContent: 'center',
    gap: modify(10),
  },

  bottomContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  bottomContent: {
    flexDirection: 'row',
    width: '100%',
    paddingVertical: 8,
    justifyContent: 'center',
  },
  buttonsContainer: {
    justifyContent: 'center',
  },
  buttonComment: {
    height: modify(86),
    width: modify(112),
    position: 'absolute',
    top: modify(32),
    right: modify(20),
  },
  button: {
    minWidth: modify(192),
  },
  facebookButton: {
    marginBottom: modify(8),
  },
  appleButton: {
    width: 'auto',
    height: adapt(44),
  },
  disclaimer: {
    marginHorizontal: screenPaddingHorizontal,
    marginBottom: iPhoneX ? safeAreaBottom : screenPaddingVertical,
  },
})
