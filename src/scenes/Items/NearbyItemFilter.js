import { useHeaderHeight } from '@react-navigation/elements'
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { BackHandler, StyleSheet, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { connect } from 'react-redux'

import {
  Button,
  HeaderBackButton,
  Icon,
  Input,
  Screen,
  Text,
} from '../../components'
import { Navigation } from '../../navigation'
import { setFilters, setSession, setUser } from '../../redux'
import { Api } from '../../services/api'
import { t } from '../../services/language'
import { fonts, sizes } from '../../style'
import {
  blackLightEmphasis,
  onSurface,
  primary,
  surface,
  transparent,
  white,
} from '../../style/colors'
import {
  buttonHeight,
  screenHeight,
  screenPaddingHorizontal,
  screenPaddingVertical,
} from '../../style/values'
import { android, iPhoneX, matches } from '../../utils'

import RecipientFilter from './components/RecipientFilter'

const NearbyItemFilter = ({
  currentPosition,
  distance,
  includeNeighbours,
  inOpenArea,
  navigation,
  selectedGroups,
  showCommercialItems,
  showNonCommercialItems,
  showUsersFilter,
  visible,
}) => {
  const headerHeight = useHeaderHeight()
  const { top } = useSafeAreaInsets()
  const [commercial, setCommercial] = useState(showCommercialItems)
  const [isSaving, setSaving] = useState(false)
  const [nonCommercial, setNonCommercial] = useState(showNonCommercialItems)
  const [searchText, setSearchText] = useState(currentPosition)

  const searchRef = useRef()
  const initial = useRef({
    distance,
    includeNeighbours,
    selectedGroups,
    showCommercialItems,
    showNonCommercialItems,
    currentPosition,
  })

  const handleClose = useCallback(async () => {
    if (isSaving) {
      return
    }

    const initialValues = initial.current

    const itemTypeFilterChanged =
      commercial !== showCommercialItems ||
      nonCommercial !== showNonCommercialItems

    const userFilterChanged =
      distance !== initialValues.distance ||
      includeNeighbours !== initialValues.includeNeighbours ||
      !matches(selectedGroups, initialValues.selectedGroups)

    const userPositionChanged =
      searchText.trim().toLowerCase() !==
      initialValues.currentPosition.trim().toLowerCase()

    if (!itemTypeFilterChanged && !userFilterChanged && !userPositionChanged) {
      return Navigation.goBack()
    }

    setSaving(prev =>
      itemTypeFilterChanged || userPositionChanged ? true : prev,
    )

    if (itemTypeFilterChanged) {
      const userResponse = await Api.put('me', {
        showCommercialItems: commercial,
        showNonCommercialItems: nonCommercial,
      })

      if (userResponse.ok) {
        setUser(userResponse.data)
      }
    }

    if (userFilterChanged) {
      setFilters('request', {
        distance,
        includeNeighbours,
        groups: selectedGroups,
      })
    }

    if (userPositionChanged) {
      if (searchText.trim().length > 0) {
        const positionResponse = await Api.post('me/current-position', {
          address: searchText,
        })

        if (positionResponse.ok) {
          setSession({ currentPosition: positionResponse.data })
        }
      } else {
        const removalResponse = await Api.delete('me/current-position')
        if (removalResponse.ok) {
          setSession({ currentPosition: null })
        }
      }
    }

    setTimeout(() => {
      setSession({ itemsConditionsChangedAt: new Date() })
    }, 500)
    Navigation.goBack()
  }, [
    isSaving,
    commercial,
    showCommercialItems,
    nonCommercial,
    showNonCommercialItems,
    distance,
    includeNeighbours,
    navigation,
    selectedGroups,
    searchText,
  ])

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: btn => <HeaderBackButton {...btn} onPress={handleClose} />,
    })
  }, [handleClose, navigation])

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        handleClose()
        return true
      },
    )

    return () => backHandler.remove()
  }, [handleClose])

  return (
    <Screen
      scrolling
      name={'Nearby Items Filter'}
      style={[
        styles.content,
        {
          paddingTop: headerHeight + screenPaddingVertical,
          minHeight: screenHeight - (android ? top : 0),
        },
      ]}
      containerStyle={styles.container}
    >
      <Text h2 style={styles.title}>
        {t('requests.filterSettings')}
      </Text>
      {showUsersFilter && (
        <View style={styles.usersContainer}>
          <Text style={styles.filterTitle}>{t('filterTypeOfAd')}</Text>
          <View style={styles.usersButtons}>
            <ToggleButton
              color={onSurface}
              onPress={() => setNonCommercial(prev => !prev)}
              selected={nonCommercial}
              title={t('filterBorrow')}
              style={{ marginRight: sizes.M }}
            />
            <ToggleButton
              color={onSurface}
              onPress={() => setCommercial(prev => !prev)}
              selected={commercial}
              title={t('filterRent')}
            />
          </View>
        </View>
      )}

      <Text style={styles.filterTitle}>
        {t('requests.showRentalAdsCloseTo')}
      </Text>
      <Input
        ref={searchRef}
        value={searchText}
        placeholder={t('requests.address')}
        onChangeText={text => setSearchText(text)}
        blurOnSubmit={true}
        returnKeyType={'done'}
        autoCompleteType={'off'}
        selectTextOnFocus={true}
        iconRight={
          searchText?.length > 0 ? (
            <Icon
              name={'close'}
              color={blackLightEmphasis}
              onPress={() => {
                setSearchText('')
                searchRef.current?.blur()
              }}
              style={{ marginTop: 18, marginRight: 8 }}
            />
          ) : (
            <Icon name={'search'} style={{ marginRight: 8 }} />
          )
        }
      />

      <Text style={styles.filterTitle}>{t('requests.whereToSearch')}</Text>
      <RecipientFilter
        distance={distance}
        filterKey={'nearbyItems'}
        includeNeighbours={includeNeighbours}
        renderNeighbours={inOpenArea}
        selectedGroups={selectedGroups}
        visible={visible}
      />
      <View style={styles.buttons}>
        <Button title={t('actions.filter')} onPress={handleClose} />
      </View>
    </Screen>
  )
}

const mapStateToProps = state => {
  const filters = state.settings.filters?.nearbyItems || {}

  return {
    distance: typeof filters.distance === 'number' ? filters.distance : 5,
    includeNeighbours: filters.includeNeighbours,
    inOpenArea: !!state.user.inOpenArea,
    selectedGroups: filters.groups || [],
    showCommercialItems: state.user.showCommercialItems,
    showNonCommercialItems: state.user.showNonCommercialItems,
    showUsersFilter: state.settings.system?.settings?.showUsersFilter === true,
    currentPosition: state.session.currentPosition?.address ?? '',
  }
}

const mergeProps = (stateProps, _, ownProps) => {
  return {
    ...ownProps,
    ...stateProps,
  }
}

const ToggleButton = ({ color, title, onPress, selected, style }) => {
  const buttonStyle = StyleSheet.flatten([
    styles.toggleButton,
    selected && {
      borderColor: transparent,
      backgroundColor: color,
    },
    !selected && {
      borderColor: color,
      backgroundColor: transparent,
    },
  ])

  const textStyle = StyleSheet.flatten([
    fonts.button,
    selected && {
      color: white,
    },
    !selected && {
      color: color,
    },
  ])

  return (
    <TouchableOpacity onPress={onPress} style={style}>
      <View style={buttonStyle}>
        <Text style={textStyle}>{title}</Text>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: surface,
  },
  content: {
    paddingHorizontal: screenPaddingHorizontal,
    paddingBottom: iPhoneX ? 34 : screenPaddingVertical,
  },
  title: {
    marginBottom: sizes.L,
  },
  usersContainer: {
    marginBottom: sizes.XXL,
  },
  filterTitle: {
    ...fonts.h4,
    marginBottom: sizes.M,
  },
  usersButtons: {
    flexDirection: 'row',
  },
  userButton: {
    borderWidth: 1,
    borderColor: primary,
    marginRight: sizes.M,
  },
  touchable: {
    flex: 1,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: sizes.XXL,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: buttonHeight,
    paddingHorizontal: 24,
    borderRadius: buttonHeight / 2,
    borderWidth: 1,
  },
})

export default connect(mapStateToProps, null, mergeProps)(NearbyItemFilter)
