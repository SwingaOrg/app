import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs'
import { useHeaderHeight } from '@react-navigation/elements'
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { Animated, Platform, StyleSheet, View } from 'react-native'
import Share from 'react-native-share'
import { connect } from 'react-redux'

import {
  LoadingPlaceholder,
  Screen,
  Text,
  HeaderActionButton,
  Placeholder,
  Button,
  RefreshControl,
} from '../../components'
import { showInfoModal } from '../../modals'
import {
  COMPANY_ITEM,
  CUSTOM_ITEM_REQUEST,
  FILTER_NEARBY_ITEMS,
  ITEM_REQUEST,
  NEARBY_ITEMS,
  SEARCH_NEARBY_ITEMS,
} from '../../navigation/routes'
import {
  getMessages,
  getNearbyItems,
  setFilters,
  setSession,
} from '../../redux'
import { Scripts, navigate } from '../../scripts'
import { Api } from '../../services/api'
import HandshakeButton from '../../services/handshakes/components/HandshakeButton'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { StateMonitor } from '../../services/stateMonitor'
import { sizes, fonts } from '../../style'
import { secondaryDark } from '../../style/colors'
import {
  screenPaddingHorizontal,
  screenHeight,
  screenPaddingVertical,
} from '../../style/values'
import { adapt, mapScrolling } from '../../utils'

import { NearbyItemList, CompanyList } from './components'

const iconFilter = require('../../resources/images/icon-filter.png')
const noItemsPlaceholder = require('../../resources/images/placeholder-no-nearby-items.png')

const NearbyItems = ({
  currentRoute,
  hasError,
  itemsByInterests,
  itemsLoading,
  navigation,
  route,
  showCommercialItems,
  showNonCommercialItems,
  unreadMessage,
  userName,
  itemsConditionsChangedAt,
  companies,
}) => {
  const headerHeight = useHeaderHeight()
  const [barFilters] = useState({
    userType: {
      showCommercialItems,
      showNonCommercialItems,
    },
    recipients: {},
  })
  const [focused, setFocused] = useState(true)
  const [isLoading, setLoading] = useState(false)
  const [isRefreshing, setRefreshing] = useState(false)
  const [showFilter, setShowFilter] = useState(false)

  const scrollY = useRef(new Animated.Value(0)).current

  const goTo = useCallback(async toRoute => {
    Scripts.add(navigate(toRoute))
  }, [])

  const handleItemPress = async item => {
    if (isLoading) {
      return
    }

    if (item.isCommercial) {
      setLoading(true)
      const response = await Api.get(`items/${item.itemId}`)
      setLoading(false)

      if (response.ok) {
        const params = { item: response.data, origin: NEARBY_ITEMS }
        Scripts.add(navigate(COMPANY_ITEM, params))
      } else if (response.status > 0) {
        Notices.showUnknownError()
      }
    } else {
      Scripts.add(navigate(ITEM_REQUEST, item))
    }
  }

  const fetchData = useCallback(async () => {
    getNearbyItems()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsConditionsChangedAt])

  const refreshData = async () => {
    if (isRefreshing || itemsLoading) {
      return
    }

    setRefreshing(true)
    getNearbyItems()
    await fetchCompanies()
  }

  const renderRefresh = () => {
    return (
      <RefreshControl
        delay={10}
        refreshing={isRefreshing}
        onRefresh={refreshData}
      />
    )
  }

  const invite = async () => {
    try {
      const message = t('profile.inviteMessage', {
        url: 'http://download.swinga.coop',
      })

      const options = Platform.select({
        default: {
          title: t('profile.invite'),
          message,
        },
      })

      await Share.open(options)
    } catch {}
  }

  const renderFooter = () => {
    return (
      <View style={styles.footer}>
        <Text style={styles.footerTitle}>{t('nearbySomethingElse')}</Text>
        <Button
          raised
          title={t('nearbyAsk')}
          onPress={() => goTo(CUSTOM_ITEM_REQUEST)}
          style={styles.footerButton}
        />
        <Text style={styles.footerInviteTitle}>
          {t('nearby.inviteHeading')}
        </Text>
        <Button
          raised
          onPress={invite}
          style={styles.footerButton}
          title={t('profile.invite')}
        />
      </View>
    )
  }

  const renderSection = (section, index, isLastSection) => {
    const { title, items } = section
    if (!Array.isArray(items) || items.length === 0) {
      return null
    }

    const sectionStyle = StyleSheet.flatten([
      styles.section,
      isLastSection && {
        marginBottom: 0,
      },
    ])

    return (
      <NearbyItemList
        key={index.toString()}
        title={title}
        items={items}
        onItemPress={handleItemPress}
        style={sectionStyle}
      />
    )
  }

  const renderSections = sections => {
    return sections.map((section, index) =>
      renderSection(section, index, index + 1 >= sections.length),
    )
  }

  const fetchCompanies = async () => {
    const response = await Api.get('/users')
    if (response.ok) {
      return response.data.data
    } else {
      Notices.showUnknownError()
    }
  }

  const renderCompanies = () => {
    return <CompanyList data={companies} />
  }

  const renderHeaderButtons = useCallback(() => {
    return (
      <View style={styles.headerButtons}>
        <HeaderActionButton
          small
          icon={{ source: !showFilter && iconFilter, name: 'close' }}
          onPress={() => goTo(FILTER_NEARBY_ITEMS)}
        />
        <HeaderActionButton
          small
          icon={{ name: 'search' }}
          onPress={() => goTo(SEARCH_NEARBY_ITEMS)}
        />
      </View>
    )
  }, [goTo, showFilter])

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: renderHeaderButtons,
      headerBackButtonDisplayMode: 'minimal',
    })
  }, [navigation, goTo, renderHeaderButtons])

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
    if (route.params?.requestSent === true) {
      setTimeout(() => {
        showInfoModal({ ...route.params.requestModal })
        getMessages()
      }, 500)
    }
  }, [route])

  useEffect(() => {
    const unsubscribe = navigation.addListener('blur', () => {
      setTimeout(() => {
        setShowFilter(false)
      }, 500)
      StateMonitor.removeFocusListener('NearbyItems')
    })

    return unsubscribe
  }, [currentRoute, navigation])

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      setFocused(true)

      StateMonitor.addFocusListener('NearbyItems', seconds => {
        if (seconds > 10) {
          setSession({ itemsConditionsChangedAt: new Date() })
        }
      })
    })

    return unsubscribe
  }, [navigation])

  useEffect(() => {
    if (!itemsLoading) {
      setRefreshing(false)
    }
  }, [itemsLoading])

  // When the nearby items-filter changes we copy it to requests
  useEffect(() => {
    if (typeof barFilters?.recipients === 'object') {
      setFilters('request', barFilters.recipients)
    }
  }, [barFilters])

  return (
    <>
      <Screen name={'NearbyItems'} scrollRef={scrollY} style={styles.container}>
        <LoadingPlaceholder
          height={screenHeight - useBottomTabBarHeight()}
          onFetchData={fetchData}
          loading={itemsLoading}
          onScroll={mapScrolling(scrollY, false)}
          refreshControl={renderRefresh()}
          scrollEventThrottle={16}
          style={{ paddingTop: headerHeight }}
          visible={focused}
        >
          {!hasError && (
            <>
              <View style={styles.listHeader}>
                <Text h1 style={styles.headerTitle}>
                  {`${t('nearbyHello')} ${userName}!\n${t('nearbyWhatDoYouNeed')}`}
                </Text>
              </View>
            </>
          )}
          <Placeholder
            description={t('nearbyNoItemsText')}
            error={hasError && t('nearbyFetchError')}
            icon={{ name: 'home' }}
            image={{
              source: noItemsPlaceholder,
              width: 250,
              height: 250,
            }}
            title={t('nearbyNoItemsTitle')}
            style={styles.placeholder}
            visible={
              hasError || (!itemsByInterests.length && !companies.length)
            }
          />
          {showCommercialItems &&
            Array.isArray(companies) &&
            companies.length > 0 &&
            renderCompanies()}
          {!hasError && itemsByInterests.length > 0 && (
            <>
              {renderSections(itemsByInterests)}
              {renderFooter()}
            </>
          )}
        </LoadingPlaceholder>
      </Screen>
      <HandshakeButton />
    </>
  )
}

const mapStateToProps = state => {
  const messages = state.settings.system?.messages
  const lastMessage = messages?.length > 0 && messages[messages.length - 1]
  const lastReadId = state.session.lastReadSystemMessage

  return {
    currentRoute: state.session.currentRoute,
    hasError:
      state.nearbyItems.finishedInitialLoading &&
      Boolean(state.nearbyItems.error),
    inOpenArea: !!state.user.inOpenArea,
    itemsByInterests: state.nearbyItems.data,
    itemsLoading: state.nearbyItems.isLoading,
    companies: state.nearbyItems.users,
    showCommercialItems: state.user.showCommercialItems,
    showNonCommercialItems: state.user.showNonCommercialItems,
    showUsersFilter: state.settings.system?.settings?.showUsersFilter === true,
    unreadMessage: lastMessage?.id !== lastReadId && lastMessage,
    userName: state.user.firstname,
    userCity: state.user.city,
    itemsConditionsChangedAt: state.session.itemsConditionsChangedAt,
  }
}

const styles = StyleSheet.create({
  container: {
    //
  },
  list: {
    flex: 1,
  },

  listHeader: {
    marginTop: screenPaddingVertical,
  },
  headerTitle: {
    marginLeft: screenPaddingHorizontal,
    marginBottom: sizes.M,
  },
  headerButtons: {
    flexDirection: 'row',
    right: -8,
  },

  section: {
    marginBottom: sizes.XL,
  },

  footer: {
    marginTop: adapt(64),
    marginBottom: sizes.M * 2 + 56,
    paddingHorizontal: screenPaddingHorizontal,
  },

  placeholder: {
    //
  },

  footerTitle: {
    ...fonts.h2,
    color: secondaryDark,
    marginBottom: sizes.M,
  },
  footerInviteTitle: {
    ...fonts.h2,
    color: secondaryDark,
    marginBottom: sizes.M,
    marginTop: sizes.XXL,
  },
  footerButtonContainer: {
    alignSelf: 'flex-start',
  },
  footerButton: {
    alignSelf: 'flex-start',
  },
})

export default connect(mapStateToProps)(NearbyItems)
