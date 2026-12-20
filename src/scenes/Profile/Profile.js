import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs'
import { useHeaderHeight } from '@react-navigation/elements'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native'
import Share from 'react-native-share'
import { connect } from 'react-redux'

import {
  Avatar,
  Button,
  DataList,
  Icon,
  Screen,
  Text,
  UserItem,
  Placeholder,
  UserModal,
  ActionButton,
  LoadingPlaceholder,
  ScrollView,
} from '../../components'
import {
  PROFILE_IMAGE,
  LOANS,
  ITEMS,
  GROUPS,
  EDIT_PROFILE,
  REPORT,
} from '../../navigation/routes'
import { getNeighbours, setInterests } from '../../redux'
import { Scripts, navigate } from '../../scripts'
import { Api } from '../../services/api'
import HandshakeButton from '../../services/handshakes/components/HandshakeButton'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { StateMonitor } from '../../services/stateMonitor'
import { sizes, fonts } from '../../style'
import { textFaded, transparent } from '../../style/colors'
import {
  portraitHeight,
  screenHeight,
  screenPaddingHorizontal,
  screenPaddingVertical,
} from '../../style/values'
import {
  adapt,
  android,
  delay,
  getWindowDimensions,
  iOS,
  matches,
} from '../../utils'

import NeighbourFilter from './components/NeighbourFilter'
import NeighbourMap, { mapHeight } from './components/NeighbourMap'

const iconFilter = require('../../resources/images/icon-filter.png')
const iconShareAndroid = require('../../resources/images/icon-share-android.png')
const iconShareIos = require('../../resources/images/icon-share-ios.png')
const neighboursPlaceholder = require('../../resources/images/placeholder-no-nearby-items.png')
const mapPlaceholder = require('../../resources/images/screens/profile/background.jpg')

const avatarSize = adapt(80)
const mapPlaceholderBaseHeight = 208

const Profile = ({
  currentPosition,
  groups,
  hasError,
  includeNeighbours,
  inOpenArea,
  renderNeighbours,
  interests,
  isLoading,
  meta,
  neighbours,
  selectedGroups,
  user,
  userAddress,
}) => {
  const [filter, setFilter] = useState({
    includeNeighbours,
    groups: selectedGroups,
  })
  const [headerHeight, setHeaderHeight] = useState(0)
  const [selectedNeighbour, setSelectedNeighbour] = useState()
  const [showFilter, setShowFilter] = useState(false)
  const navigationHeaderHeight = useHeaderHeight()
  const mapPlaceholderOffset = iOS ? navigationHeaderHeight : 0
  const mapPlaceholderHeight = mapPlaceholderBaseHeight + mapPlaceholderOffset

  const listRef = useRef()
  const loaderRef = useRef()

  const goToItems = useCallback(() => {
    Scripts.add(navigate(ITEMS))
  }, [])

  const goToLoans = useCallback(() => {
    Scripts.add(navigate(LOANS))
  }, [])

  const goToGroups = useCallback(() => {
    Scripts.add(navigate(GROUPS))
  }, [])

  const goToProfileImage = useCallback(() => {
    Scripts.add(navigate(PROFILE_IMAGE))
  }, [])

  const goToEditProfile = useCallback(async () => {
    try {
      if (interests.length === 0) {
        const interestResponse = await Api.get('interests?per_page=50')
        if (interestResponse.ok) {
          setInterests(interestResponse.data)
        } else {
          throw interestResponse
        }
      }

      await delay(100)
      Scripts.add(navigate(EDIT_PROFILE))
    } catch (error) {
      if (error.status > 0) {
        Notices.showUnknownError()
      }
    }
  }, [interests])

  const fetchData = useCallback(() => {
    if (filter) {
      getNeighbours()
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, currentPosition, userAddress])

  const handleUserChanges = useCallback(async changes => {
    if (!Array.isArray(changes)) {
      return
    }

    for (const change of changes) {
      if (!change?.user) {
        continue
      }

      await delay(300)
      switch (change?.status) {
        case 'blocked':
          listRef.current?.patchItem(change.user.id, { blocked: true })
          break
        case 'unblocked':
          listRef.current?.patchItem(change.user.id, { blocked: false })
          break
        case 'report':
          Scripts.add(
            navigate(REPORT, {
              id: change.user.id,
              title:
                change.user?.displayName ||
                `${change.user?.firstname || change.user?.lastname}`,
              type: 'user',
            }),
          )
          break
      }
    }
  }, [])

  const invite = useCallback(async () => {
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
  }, [])

  useEffect(() => {
    StateMonitor.addFocusListener('Profile', seconds => {
      if (seconds > 10) {
        getNeighbours()
      }
    })

    return () => {
      StateMonitor.removeFocusListener('Profile')
    }
  }, [])

  useEffect(() => {
    loaderRef.current?.scrollTo({
      x: 0,
      y: iOS ? portraitHeight / 2 : 0,
      animated: true,
    })
  }, [fetchData])

  const renderHeader = useMemo(() => {
    const { firstname, lastname, address, city } = user
    const userName = `${firstname} ${lastname}`
    const userInitials = firstname[0] + lastname[0]
    const usersAddress = `${address}, ${city}`

    const avatarStyle = StyleSheet.flatten([
      styles.avatar,
      {
        top:
          inOpenArea || currentPosition
            ? mapHeight - avatarSize / 2
            : mapPlaceholderHeight - avatarSize / 2,
      },
    ])

    return (
      <View
        onLayout={({ nativeEvent }) =>
          setHeaderHeight(
            inOpenArea || currentPosition
              ? nativeEvent.layout.height - (iOS ? portraitHeight / 2 : 0)
              : nativeEvent.layout.height - (iOS ? mapPlaceholderOffset : 0),
          )
        }
        style={styles.header}
      >
        {inOpenArea || currentPosition ? (
          <NeighbourMap uri={meta.mapUri} />
        ) : (
          <Image
            source={mapPlaceholder}
            style={[styles.mapPlaceholder, { height: mapPlaceholderHeight }]}
          />
        )}
        <Avatar
          initials={userInitials}
          imageSource={user.images?.default?.url}
          style={avatarStyle}
          size={avatarSize}
          onPress={goToProfileImage}
        />
        <View style={styles.userContainer}>
          <View style={styles.titleContainer}>
            <View style={styles.padding} />
            <Text style={styles.title}>
              {t('profileHello')} {userName}
            </Text>
            <TouchableOpacity onPress={goToEditProfile}>
              <View style={styles.padding}>
                <Icon
                  name={'edit'}
                  size={adapt(20)}
                  color={'#262626'}
                  style={styles.editIcon}
                />
              </View>
            </TouchableOpacity>
          </View>
          <Text style={styles.address}>{usersAddress}</Text>
          <View style={styles.buttons}>
            <Button
              plain
              title={t('profile.myLoans')}
              icon={{ name: 'swap-horiz' }}
              onPress={goToLoans}
            />
            <Button
              plain
              title={t('profile.myItems')}
              icon={{ name: 'assignment' }}
              onPress={goToItems}
            />
            <Button
              plain
              title={t('profile.myGroups')}
              icon={{ name: 'group' }}
              onPress={goToGroups}
            />
          </View>
          <Button
            fullPadding
            icon={{ source: android ? iconShareAndroid : iconShareIos }}
            alignIcon={'right'}
            title={t('profile.invite')}
            style={styles.inviteButton}
            onPress={invite}
          />
          <View style={styles.separator} />
        </View>
        <View style={styles.listInfoContainer}>
          <Text body1 style={styles.listTitle}>
            {t('neighbours.sharingTitle')}
          </Text>
          {groups.length > 0 && (
            <TouchableOpacity onPress={() => setShowFilter(true)}>
              <View style={styles.padding}>
                <Icon
                  source={iconFilter}
                  size={adapt(20)}
                  color={'#262626'}
                  style={styles.filterIcon}
                />
              </View>
            </TouchableOpacity>
          )}
        </View>
        <Text body2 style={styles.listDescription}>
          {t('neighbours.sharingDescription')}
        </Text>
      </View>
    )
  }, [
    user,
    inOpenArea,
    currentPosition,
    mapPlaceholderHeight,
    meta.mapUri,
    goToProfileImage,
    goToEditProfile,
    goToLoans,
    goToItems,
    goToGroups,
    invite,
    groups.length,
    mapPlaceholderOffset,
  ])

  const renderPlaceholder = useMemo(() => {
    return (
      <Placeholder
        title={t('profileNeighbourPlaceholderTitle')}
        description={t('profileNeighbourPlaceholderText')}
        icon={{ name: 'group' }}
        image={{ source: neighboursPlaceholder, width: 128, height: 128 }}
        visible={!neighbours.length}
        loading={isLoading}
        error={hasError && t('profileNeighbourPlaceholderError')}
      />
    )
  }, [hasError, neighbours, isLoading])

  const loaderHeight = screenHeight - headerHeight - useBottomTabBarHeight()
  const listContentStyle = StyleSheet.flatten([
    styles.content,
    {
      minHeight: loaderHeight,
    },
  ])

  return (
    <Screen name={'Profile'}>
      <LoadingPlaceholder
        contentInset={{
          top: inOpenArea ? -(portraitHeight / 2) : -mapPlaceholderOffset,
        }}
        height={loaderHeight}
        loading={isLoading}
        ListHeaderComponent={renderHeader}
        offset={headerHeight}
        onFetchData={fetchData}
        onEndReached={() => {
          listRef.current?.getData?.call(this)
        }}
        onEndReachedOffset={portraitHeight / 2}
        ref={loaderRef}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={styles.loader}
        visible={true}
      >
        <DataList
          bounces={false}
          component={ScrollView}
          contentContainerStyle={listContentStyle}
          data={neighbours}
          dataPath={'neighbours'}
          ListEmptyComponent={renderPlaceholder}
          meta={meta}
          ref={listRef}
          renderItem={({ item }) =>
            renderNeighbour(item, () => setSelectedNeighbour(item))
          }
          scrollEnabled={true}
          scrollEventThrottle={16}
          url={getNeighboursUrl(filter.groups, filter.includeNeighbours)}
        />
      </LoadingPlaceholder>

      <HandshakeButton />
      <NeighbourFilter
        filterKey={'neighbours'}
        includeNeighbours={includeNeighbours}
        renderNeighbours={renderNeighbours}
        onDisappear={change =>
          setFilter(prev =>
            !matches(change, prev, undefined, true) ? change : prev,
          )
        }
        onDismiss={() => setShowFilter(false)}
        selectedGroups={selectedGroups}
        visible={showFilter}
      />
      <UserModal
        onChange={handleUserChanges}
        onDisappear={() => setSelectedNeighbour(null)}
        user={selectedNeighbour}
      />
    </Screen>
  )
}

const getNeighboursUrl = (groups, withNeighbours = true) => {
  let params = Array.isArray(groups) ? `?groups=${groups.join(',')}` : ''

  params = !withNeighbours
    ? `${params}${params.length > 0 ? '&' : '?'}distance=null`
    : params

  const width = Math.round(getWindowDimensions().width)
  const height = Math.round(adapt(208 + (iOS ? portraitHeight / 2 : 0)))
  const offset = iOS ? 0.0075 : 0
  const mapSize = `${params.length > 0 ? '&' : '?'}map_size=${width}x${height}-${offset}`

  return `me/neighbours${params}${mapSize}`
}

const renderNeighbour = (neighbour, onPress) => {
  return (
    <UserItem
      key={neighbour.id}
      user={neighbour}
      style={styles.neighbour}
      title={neighbour.displayName}
      subtitle={neighbour.displayAddress}
      showDistance={false}
      action={
        <ActionButton
          small
          color={transparent}
          icon={{ color: textFaded, name: 'more-vert' }}
          onPress={onPress}
          containerStyle={styles.action}
        />
      }
    />
  )
}

const mapStateToProps = state => {
  const filters = state.settings.filters?.neighbours || {}
  const inOpenArea = !!state.user?.inOpenArea

  return {
    finishedInitialLoading: state.neighbours.finishedInitialLoading,
    groups: state.groups.data,
    hasError:
      state.neighbours.data.length === 0 &&
      state.neighbours.finishedInitialLoading &&
      state.neighbours.hasError,
    isLoading: state.neighbours.isLoading,
    inOpenArea,
    interests: state.interests.data,
    items: state.items.data,
    meta: state.neighbours.meta,
    neighbours: state.neighbours.data,
    selectedGroups: filters.groups || [],
    includeNeighbours: !inOpenArea
      ? false
      : state.groups?.data?.length > 0
        ? (filters.includeNeighbours ?? false)
        : true,
    renderNeighbours: inOpenArea,
    user: state.user,
    userAddress: state.user.address,
    currentPosition: state.session.currentPosition?.address ?? null,
  }
}

const editSize = adapt(20) + sizes.S * 2

const styles = StyleSheet.create({
  content: {
    paddingTop: 0,
    paddingHorizontal: 0,
    paddingBottom: adapt(56) + adapt(32),
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontStyle: 'italic',
  },

  header: {
    alignItems: 'center',
    marginBottom: sizes.M,
  },
  avatar: {
    position: 'absolute',
    top: mapHeight - avatarSize / 2,
    zIndex: 1,
  },
  userContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    paddingTop: avatarSize / 2 + screenPaddingVertical,
    paddingHorizontal: screenPaddingHorizontal,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    ...fonts.h2,
    textAlign: 'center',
  },
  address: {
    ...fonts.body2,
    color: textFaded,
    marginBottom: sizes.L - sizes.XS,
  },
  editIcon: {
    //
  },
  padding: {
    width: editSize,
    paddingHorizontal: sizes.S,
    paddingVertical: sizes.XS,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
  },
  separator: {
    width: '100%',
    height: 1,
    marginVertical: sizes.M,
    backgroundColor: textFaded,
  },

  listInfoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: screenPaddingHorizontal,
    paddingRight: sizes.M,
    paddingVertical: sizes.S,
  },
  listTitle: {
    flex: 1,
    marginTop: adapt(3),
    marginRight: sizes.S,
  },
  listDescription: {
    width: '100%',
    paddingHorizontal: screenPaddingHorizontal,
  },
  filterIcon: {
    //
  },

  neighbour: {
    marginLeft: screenPaddingHorizontal,
    marginRight: sizes.M,
    marginBottom: sizes.S,
  },
  action: {
    position: 'relative',
    margin: 0,
    right: undefined,
    bottom: undefined,
  },

  inviteButton: {
    marginTop: sizes.M,
  },

  mapPlaceholder: {
    width: getWindowDimensions().width,
    resizeMode: 'cover',
  },
})

export default connect(mapStateToProps)(Profile)
