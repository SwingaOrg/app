import { useHeaderHeight } from '@react-navigation/elements'
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Animated, BackHandler, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { connect } from 'react-redux'

import {
  HeaderBackButton,
  Screen,
  Text,
  DataList,
  GridList,
} from '../../components'
import { Navigation } from '../../navigation'
import { setUser } from '../../redux'
import { Api } from '../../services/api'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { fonts, sizes } from '../../style'
import { onSurface, secondaryDark } from '../../style/colors'
import {
  screenHeight,
  screenPaddingHorizontal,
  screenPaddingVertical,
} from '../../style/values'
import { android, mapScrolling, matches } from '../../utils'
import { Item } from '../AccountSetup/components/Item'

import ItemForm from './components/ItemForm'

const AddItem = ({ navigation, route, interests, userItems }) => {
  const headerHeight = useHeaderHeight()
  const { top } = useSafeAreaInsets()
  const [isSaving, setSaving] = useState(false)
  const [data] = useState(route.params.data)
  const [meta] = useState(route.params.meta)

  const [initial] = useState(userItems.map(({ id }) => id))
  const [selected, setSelected] = useState(userItems.map(({ id }) => id))
  const [hasChanged, setChanged] = useState(false)

  const [title, setTitle] = useState('')
  const [interest, setInterest] = useState()

  const scrollY = useRef(new Animated.Value(0)).current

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
      if (hasChanged) {
        setSelected(previous => {
          return !previous.includes(item.id)
            ? previous.concat([item.id])
            : previous
        })
      } else {
        if (!userItems.find(({ id }) => id === item.id)) {
          setUser({ items: [...userItems].concat([item]) })
        }
      }

      Notices.show(`${item.title} ${t('itemsAdded')}`)
      Navigation.goBack()
    },
    [userItems, hasChanged],
  )

  const handleError = useCallback(response => {
    if (response?.status === 409) {
      Notices.show(t('itemsAlreadyExists'))
    } else if (response?.status > 0) {
      Notices.showUnknownError()
    }
  }, [])

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <HeaderBackButton onPress={saveOnLeaving} />,
    })
  }, [navigation, saveOnLeaving])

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

  useEffect(() => {
    setChanged(!matches(selected.sort(), initial.sort()))
  }, [selected, initial])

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

  const renderHeader = useMemo(() => {
    return (
      <>
        <Text style={styles.title}>{t('itemsInfo')}</Text>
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
        <Text style={styles.subtitle}>{t('itemsDoYouHaveThis')}</Text>
      </>
    )
  }, [title, interest, interests, finishRequest, handleError])

  return (
    <Screen name={'Create Item'} scrollRef={scrollY}>
      <DataList
        url={'items?scope=chosen-interests'}
        data={data}
        meta={meta}
        onScroll={mapScrolling(scrollY, false)}
        component={GridList}
        renderItem={({ item }) => renderItem(item)}
        extraData={[selected]}
        keyExtractor={(_, index) => index.toString()}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={[
          styles.content,
          {
            minHeight: screenHeight - (android ? top : 0),
            paddingTop: screenPaddingVertical + headerHeight,
          },
        ]}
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

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: screenPaddingHorizontal,
  },
  title: {
    ...fonts.h2,
    color: secondaryDark,
    marginBottom: sizes.L,
  },
  subtitle: {
    ...fonts.h3,
    color: onSurface,
    marginBottom: sizes.L,
  },
  form: {
    marginBottom: sizes.L,
  },
  selectedItem: {
    backgroundColor: 'transparent',
  },
  itemImage: {
    width: '60%',
    height: '60%',
  },
})

export default connect(mapStateToProps)(AddItem)
