import { useHeaderHeight } from '@react-navigation/elements'
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { Animated, ScrollView, StyleSheet, View, Easing } from 'react-native'
import { connect } from 'react-redux'

import {
  HeaderSearch,
  Screen,
  Touchable,
  Text,
  Placeholder,
} from '../../components'
import { showInfoModal } from '../../modals'
import { Navigation } from '../../navigation'
import {
  COMPANY_ITEM,
  ITEM_REQUEST,
  SEARCH_NEARBY_ITEMS,
} from '../../navigation/routes'
import { getMessages } from '../../redux'
import { navigate, Scripts } from '../../scripts'
import { Api } from '../../services/api'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { sizes, fonts } from '../../style'
import { surface } from '../../style/colors'
import {
  tabBarHeight,
  screenHeight,
  screenPaddingHorizontal,
  safeAreaBottom,
  screenPaddingVertical,
} from '../../style/values'
import { iPhoneX, adapt } from '../../utils'

import { NearbyItemList } from './components'
import CustomRequestForm from './components/CustomRequestForm'

const searchPlaceholder = require('../../resources/images/placeholder-search.png')

const NearbyItemSearch = ({ inOpenArea, navigation, filter, route }) => {
  const headerHeight = useHeaderHeight()
  const [isLoading, setLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [items, setItems] = useState([])

  const [title, setTitle] = useState('')

  const [animation] = useState(new Animated.Value(0))

  const searchTimer = useRef()
  const inputSearch = useRef()

  const animateSuggestions = useCallback(
    (action = 'hide') => {
      Animated.timing(animation, {
        duration: 200,
        toValue: action === 'hide' ? 0 : 1,
        easing: Easing.ease,
        useNativeDriver: false,
      }).start(() => {
        if (action === 'hide') {
          setSuggestions([])
        }
      })
    },
    [animation],
  )

  const getSuggestions = useCallback(
    async query => {
      if (query.length === 0) {
        setSuggestions([])
      }

      const distance =
        inOpenArea && filter.includeNeighbours
          ? `&distance=${filter.distance}`
          : ''

      const groups = `&groups=${filter.groups.join(',')}`

      const response = await Api.get(
        `items?query=${query}${distance}${groups}&per_page=10`,
      )
      if (response.ok) {
        const result = response.data.data.map(item => ({
          ...item,
          match: query,
        }))
        setSuggestions(result)
      }
    },
    [filter, inOpenArea],
  )

  const finishRequest = useCallback(() => {
    getMessages()
    Notices.show(t('requestSent'))
    Navigation.goBack()
  }, [])

  const handleClear = useCallback(() => {
    setSearchValue('')
    setItems([])
    inputSearch.current.focus()
    setHasSearched(false)
    setTitle('')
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
        Scripts.add(
          navigate(COMPANY_ITEM, {
            item: response.data,
            origin: SEARCH_NEARBY_ITEMS,
          }),
        )
      } else if (response.status > 0) {
        Notices.showUnknownError()
      }
    } else {
      Scripts.add(navigate(ITEM_REQUEST, item))
    }
  }

  const search = useCallback(
    async query => {
      inputSearch.current.blur()
      animateSuggestions('hide')
      if (query.length === 0 || isLoading) {
        setHasSearched(true)
        return
      }

      const distance =
        inOpenArea && filter.includeNeighbours
          ? `&distance=${filter.distance}`
          : ''

      const groups = `&groups=${filter.groups.join(',')}`

      setLoading(true)
      const response = await Api.get(
        `me/nearby?type=items&query=${query}${distance}${groups}`,
      )
      if (response.ok) {
        setHasSearched(true)
        setItems(response.data.data)
        setTitle(
          response.data.data.length === 0
            ? `${query.charAt(0).toUpperCase()}${query.substring(1, query.length)}`
            : '',
        )
      }
      setLoading(false)
    },
    [inOpenArea, isLoading, animateSuggestions, filter],
  )

  const handleSearchChange = useCallback(
    value => {
      setSearchValue(value)
      clearTimeout(searchTimer.current)

      const query = value.trim().toLowerCase()
      if (query.length > 0) {
        searchTimer.current = setTimeout(() => getSuggestions(query), 500)
      } else {
        setSuggestions([])
      }
    },
    [getSuggestions],
  )

  const handleSearch = useCallback(
    ({ nativeEvent: { text } }) => {
      search(text.trim())
    },
    [search],
  )

  const handleBlur = useCallback(() => {
    if (!searchValue.length) {
      animateSuggestions('hide')
    }
  }, [searchValue, animateSuggestions])

  const handleFocus = useCallback(() => {
    animateSuggestions('show')
  }, [animateSuggestions])

  const handleRequestError = useCallback(response => {
    if (response?.status > 0) {
      Notices.showUnknownError()
    }
  }, [])

  useLayoutEffect(() => {
    navigation.setOptions({
      header: () => (
        <HeaderSearch
          ref={inputSearch}
          value={searchValue}
          returnKeyType={'search'}
          placeholder={t('nearbySearch')}
          showClear={searchValue.length + items.length > 0}
          onBlur={handleBlur}
          onFocus={handleFocus}
          onChangeText={handleSearchChange}
          onPressBack={Navigation.goBack}
          onPressClear={handleClear}
          onSubmitEditing={handleSearch}
        />
      ),
    })
  }, [
    animateSuggestions,
    handleBlur,
    handleClear,
    handleFocus,
    handleSearch,
    handleSearchChange,
    items.length,
    navigation,
    search,
    searchValue,
  ])

  useEffect(() => {
    if (route.params?.requestSent === true) {
      setTimeout(() => {
        showInfoModal({ ...route.params.requestModal })
        getMessages()
      }, 500)
    }
  }, [route])

  const height = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, screenHeight - headerHeight],
  })

  const suggestionsStyle = StyleSheet.flatten([
    styles.suggestions,
    {
      height,
      top: headerHeight,
    },
  ])

  return (
    <Screen
      scrolling
      name={'Nearby Item Search'}
      animateHeader={false}
      style={{
        minHeight: screenHeight - headerHeight - tabBarHeight,
        paddingTop: headerHeight,
      }}
    >
      {hasSearched && (
        <>
          {items.length > 0 && (
            <NearbyItemList
              items={items}
              onItemPress={handleItemPress}
              style={styles.itemsList}
            />
          )}
          <Text style={styles.title}>
            {items.length > 0
              ? t('nearbySearchMismatch')
              : t('nearbySearchNoItems')}
          </Text>
          <CustomRequestForm
            title={title}
            onChangeTitle={setTitle}
            onRequestSent={finishRequest}
            onRequestError={handleRequestError}
            style={styles.request}
            visible={true}
          />
        </>
      )}
      <Animated.View style={suggestionsStyle} pointerEvents="auto">
        <ScrollView
          style={styles.list}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps={'handled'}
        >
          {suggestions.map(item =>
            renderSuggestion({
              ...item,
              onPress: () => {
                setSearchValue(item.title)
                search(item.title.toLowerCase())
              },
            }),
          )}
          {searchValue.length === 0 && suggestions.length === 0 && (
            <Placeholder
              image={{
                source: searchPlaceholder,
                width: 250,
                height: 250,
              }}
            />
          )}
        </ScrollView>
      </Animated.View>
    </Screen>
  )
}

const renderSuggestion = ({ id, onPress, title, match }) => {
  const cleanTitle = title.toLowerCase()
  const matchIndex = cleanTitle.indexOf(match)
  const matchText = title.substring(matchIndex, matchIndex + match.length)
  const texts = title.split(matchText)
  const insertAt =
    matchIndex === 0
      ? 0
      : matchIndex + match.length < title.length
        ? 1
        : texts.length

  texts.splice(
    insertAt,
    0,
    <Text key={matchText} style={styles.matching}>
      {matchText}
    </Text>,
  )

  return (
    <Touchable key={id.toString()} onPress={onPress}>
      <View style={styles.suggestion}>
        <Text style={styles.suggestionTitle}>{texts}</Text>
      </View>
    </Touchable>
  )
}

const mapStateToProps = state => ({
  filter: state.settings.filters?.nearbyItems || {
    distance: 5,
    groups: [],
    includeNeighbours: true,
  },
  inOpenArea: !!state.user.inOpenArea,
})

const styles = StyleSheet.create({
  container: {
    //
  },
  suggestions: {
    position: 'absolute',
    width: '100%',
    height: 0,
    overflow: 'hidden',
    backgroundColor: surface,
  },
  list: {
    flex: 1,
  },
  suggestion: {
    flex: 1,
    flexDirection: 'row',
    height: 48,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  suggestionTitle: {
    //
  },
  matching: {
    fontWeight: 'bold',
  },
  itemsList: {
    marginTop: adapt(20),
  },
  title: {
    ...fonts.h2,
    marginTop: screenPaddingVertical,
    marginHorizontal: screenPaddingHorizontal,
    marginBottom: sizes.L,
  },
  request: {
    paddingHorizontal: screenPaddingHorizontal,
    marginBottom: iPhoneX ? safeAreaBottom + sizes.M : screenPaddingVertical,
  },
})

export default connect(mapStateToProps)(NearbyItemSearch)
