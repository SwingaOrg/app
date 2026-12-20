import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { BackHandler, StyleSheet, Text } from 'react-native'
import { connect } from 'react-redux'

import { DataList, GridList, HeaderSearch, Screen } from '../../components'
import { Navigation } from '../../navigation'
import { setUser } from '../../redux'
import { Api } from '../../services/api'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { fonts, sizes } from '../../style'
import { secondaryDark } from '../../style/colors'
import { matches } from '../../utils'
import { Item } from '../AccountSetup/components/Item'

import ItemForm from './components/ItemForm'

const ItemSearch = ({ navigation, route, userItems, interests }) => {
  const [isSaving, setSaving] = useState(false)
  const [initialData] = useState(route.params.data)
  const [initialMeta] = useState(route.params.meta)
  const [data, setData] = useState(route.params.data)
  const [meta, setMeta] = useState(route.params.meta)

  const [initial] = useState(userItems.map(({ id }) => id))
  const [selected, setSelected] = useState(userItems.map(({ id }) => id))
  const [hasChanged, setChanged] = useState(false)

  const [title, setTitle] = useState('')
  const [interest, setInterest] = useState()

  const [isSearching, setSearching] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const searchTimer = useRef()
  const inputSearch = useRef()

  const saveOnLeaving = useCallback(async () => {
    if (hasChanged) {
      if (isSaving) {
        return Notices.show(t('itemsSaving'))
      } else {
        setSaving(true)
        const response = await Api.post('me/items', { items: selected })
        setSaving(false)

        if (response.ok) {
          setUser({ items: response.data.items })
          Notices.show(t('itemsSaved'))
        } else if (response.status > 0) {
          Notices.showUnknownError()
        }
      }
    }

    navigation.goBack()
  }, [hasChanged, isSaving, navigation, selected])

  const finishRequest = useCallback(
    item => {
      if (!userItems.find(({ id }) => id === item.id)) {
        setUser({ items: [...userItems].concat([item]) })
      }

      Notices.show(t('itemsCreated'))
      Navigation.goBack()
    },
    [userItems],
  )

  const handleError = useCallback(response => {
    if (response?.status === 409) {
      Notices.show(t('itemsAlreadyExists'))
    } else if (response?.status > 0) {
      Notices.showUnknownError()
    }
  }, [])

  const search = useCallback(
    async query => {
      if (isSearching) {
        return
      } else if (query.length === 0) {
        setData(initialData)
        setMeta(initialMeta)
        return
      }

      setSearching(true)
      const response = await Api.get(`items?per_page=18&query=${query}`)
      setSearching(false)

      if (response.ok && !matches(initialData, response.data.data, ['id'])) {
        setData(response.data.data)
        setMeta(response.data.meta)
      }
    },
    [initialData, initialMeta, isSearching],
  )

  const handleSearchChange = useCallback(
    value => {
      setSearchValue(value)
      clearTimeout(searchTimer.current)

      const query = value.trim().toLowerCase()
      if (query.length > 0) {
        searchTimer.current = setTimeout(() => search(query), 500)
      } else {
        setData(initialData)
        setMeta(initialMeta)
      }
    },
    [initialData, initialMeta, search],
  )

  const handleSubmit = useCallback(
    ({ nativeEvent: { text } }) => {
      if (text.trim().length === 0) {
        setData(initialData)
        setMeta(initialMeta)
      } else if (!isSearching) {
        search(text.trim())
        setHasSearched(true)

        setTitle(text.trim())
        setInterest(undefined)
      }

      inputSearch.current.blur()
    },
    [initialData, initialMeta, isSearching, search],
  )

  useLayoutEffect(() => {
    navigation.setOptions({
      header: () => (
        <HeaderSearch
          ref={inputSearch}
          value={searchValue}
          autoFocus={false}
          returnKeyType={'search'}
          placeholder={t('itemsSearch')}
          showClear={searchValue.length > 0}
          onChangeText={handleSearchChange}
          onSubmitEditing={handleSubmit}
          onPressClear={() => {
            setSearchValue('')
            setData(initialData)
            inputSearch.current.blur()
          }}
          onPressBack={saveOnLeaving}
        />
      ),
    })
  }, [
    handleSearchChange,
    handleSubmit,
    initialData,
    navigation,
    saveOnLeaving,
    search,
    searchValue,
  ])

  useEffect(() => {
    setChanged(!matches(selected.sort(), initial.sort()))
  }, [selected, initial])

  useEffect(() => {
    if (data.length > 0) {
      setTitle('')
      setInterest(undefined)
      setHasSearched(false)
    }
  }, [data])

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        saveOnLeaving()
        return true
      },
    )

    return () => backHandler.remove()
  }, [saveOnLeaving])

  const renderPlaceholder = useMemo(() => {
    if (data.length > 0 || !hasSearched) {
      return null
    }

    return (
      <>
        <Text style={styles.title}>{t('itemsAddYourOwn')}</Text>
        <ItemForm
          title={title}
          interest={interest}
          onChangeTitle={setTitle}
          onChangeInterest={setInterest}
          onItemCreated={finishRequest}
          onItemError={handleError}
          interests={interests}
          style={styles.form}
        />
      </>
    )
  }, [
    title,
    interest,
    interests,
    data.length,
    hasSearched,
    finishRequest,
    handleError,
  ])

  const toggleSelected = id => {
    setSelected(previous => {
      return previous.includes(id)
        ? previous.filter(i => i !== id)
        : previous.concat([id])
    })
  }

  const renderItem = ({ id, ...props }) => {
    return (
      <Item
        id={id}
        title={props.title}
        imageUrl={props.imageUrl}
        imageStyle={styles.itemImage}
        imageResizeMode={'contain'}
        onPress={() => toggleSelected(id)}
        selected={selected.includes(id)}
        selectedStyle={styles.selectedItem}
      />
    )
  }

  const queryParam =
    searchValue.trim().length > 0 ? `?query=${searchValue}` : ''

  return (
    <Screen name={'Search Items'}>
      <DataList
        url={`items${queryParam}`}
        data={data}
        meta={meta}
        component={GridList}
        renderItem={({ item }) => renderItem(item)}
        extraData={[selected]}
        keyExtractor={(_, index) => index.toString()}
        ListEmptyComponent={renderPlaceholder}
        keyboardShouldPersistTaps={'handled'}
      />
    </Screen>
  )
}

const mapStateToProps = state => {
  return {
    interests: state.interests.data,
    userItems: state.user.items,
  }
}

export default connect(mapStateToProps)(ItemSearch)

const styles = StyleSheet.create({
  selectedItem: {
    backgroundColor: 'transparent',
  },
  itemImage: {
    width: '60%',
    height: '60%',
  },
  title: {
    ...fonts.h2,
    color: secondaryDark,
    marginBottom: sizes.L,
  },
})
