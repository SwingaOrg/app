import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import PagerView from 'react-native-pager-view'
import { useReducedMotion } from 'react-native-reanimated'
import { connect } from 'react-redux'

import { SafeAreaBottom, HeaderButton } from '../../components'
import { UNAVAILABLE } from '../../navigation/routes'
import { setUser } from '../../redux'
import { getGroups, getInterests, getNearbyItems } from '../../redux/actions'
import { Scripts, endSession, navigate } from '../../scripts'
import { Api } from '../../services/api'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { primary, surface } from '../../style/colors'

import SetupAddress from './components/SetupAddress'
import SetupInterests from './components/SetupInterests'
import SetupItems from './components/SetupItems'
import SetupPermissions from './components/SetupPermissions'
import SwiperBar from './components/SwiperBar'
import { swiperBarHeight } from './values/constants'

const SETUP_ADDRESS = 0,
  SETUP_PERMISSIONS = 1,
  SETUP_INTERESTS = 2,
  SETUP_ITEMS = 3

const initialMeta = {
  perPage: 18,
  currentPage: 1,
}

const AccountSetup = ({ navigation, inOpenArea, initialStep }) => {
  const [isLoading, setLoading] = useState(false)
  const [steps] = useState(4)
  const [index, setIndex] = useState(initialStep ?? 0)
  const initialPage = useRef(index).current
  const reducedMotion = useReducedMotion()

  const [items, setItems] = useState([])
  const [meta, setMeta] = useState(initialMeta)
  const [allItemsLoaded, setAllItemsLoaded] = useState(false)
  const [selectedItems, setSelectedItems] = useState([])

  const pager = useRef(null)
  const displayedIndex = useRef(index)
  const setupAddress = useRef()
  const setupPermissions = useRef()
  const setupInterests = useRef()
  const setupItems = useRef()

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: null,
      headerRight: () => (
        <HeaderButton
          plain
          title={t('signOut')}
          onPress={() => Scripts.add(endSession())}
        />
      ),
    })
  }, [navigation])

  useEffect(() => {
    getInterests()
  }, [])

  useEffect(() => {
    if (displayedIndex.current === index) {
      return
    }

    displayedIndex.current = index
    if (reducedMotion) {
      pager.current?.setPageWithoutAnimation(index)
    } else {
      pager.current?.setPage(index)
    }
  }, [index, reducedMotion])

  const canGoBack = () => {
    return inOpenArea ? index > SETUP_PERMISSIONS : index > SETUP_INTERESTS
  }

  const goToNextStep = result => {
    let nextIndex = index + 1

    // Avoid saving the registration step for item setup, since its data fetch is triggered when leaving the interests setup
    if (nextIndex !== SETUP_ITEMS) {
      let payload = { registrationStep: nextIndex }

      // Users in closed areas skip the permissions step so their prefered distance settings are set to defaults
      if (index === SETUP_ADDRESS) {
        nextIndex = result?.inOpenArea ? SETUP_PERMISSIONS : SETUP_INTERESTS
        payload = {
          preferedDistance: 'radius',
          preferedDistanceKilometer: 0.75,
          registrationStep: nextIndex,
        }
      }

      Api.put('me', payload).then(res => {
        if (res.ok) {
          setUser(res.data)
        }
      })
    }
    setIndex(nextIndex)
  }

  const goToPreviousStep = () => {
    setIndex(prev => prev - 1)
  }

  const selectRef = forIndex => {
    switch (forIndex) {
      case SETUP_ADDRESS:
        return setupAddress
      case SETUP_PERMISSIONS:
        return setupPermissions
      case SETUP_INTERESTS:
        return setupInterests
      case SETUP_ITEMS:
        return setupItems
      default:
        return null
    }
  }

  const finishStep = async () => {
    if (isLoading) {
      return
    }

    try {
      setLoading(true)
      const result = await selectRef(index).current.submit()
      setLoading(false)
      setUser(result)

      if (index === steps - 1) {
        finishSetup()
      } else {
        goToNextStep(result)
      }
    } catch (error) {
      setLoading(false)
      if (error.message === 'AREA_CLOSED') {
        Scripts.add(navigate(UNAVAILABLE))
      }
    }
  }

  const finishSetup = async () => {
    if (isLoading) {
      return
    }

    try {
      setLoading(true)
      const response = await Api.put('me', { registrationStep: 6 })
      setLoading(false)

      if (!response.ok) {
        return Notices.showConnectionError()
      }
      const { registrationStep } = response.data
      setUser({ registrationStep })
      getGroups()
      getNearbyItems()
    } catch {
      setLoading(false)
    }
  }

  const toggleSelectedItem = id => {
    setSelectedItems(
      selectedItems.includes(id)
        ? selectedItems.filter(i => i !== id)
        : selectedItems.concat([id]),
    )
  }

  const handleInterestsChange = async changed => {
    await getGenericItems({
      reset: Boolean(changed || !items.length),
    })
  }

  const getGenericItems = async ({ reset }) => {
    const currentItems = reset ? [] : items

    const perPage = meta.perPage
    const page = reset ? 1 : meta.currentPage + 1
    const url = `items?page=${page}&per_page=${perPage}&scope=chosen-interests`

    const response = await Api.get(url)
    if (response.ok) {
      const { data, meta: newMeta } = response.data
      const newItems = data.filter(
        item => !currentItems.find(({ id }) => id === item.id),
      )
      const allItems = [...currentItems, ...newItems]
      setMeta(newMeta)
      setItems(allItems)
      setAllItemsLoaded(page === newMeta.totalPages)
      setSelectedItems(
        selectedItems.filter(id => allItems.find(i => i.id === id)),
      )
      return true
    } else {
      // Handle error here
      Notices.showConnectionError()
      throw response
    }
  }

  const lastIndex = steps - 1

  return (
    <View style={styles.container}>
      <View style={styles.pages}>
        <PagerView
          ref={pager}
          style={styles.pager}
          initialPage={initialPage}
          scrollEnabled={false}
          offscreenPageLimit={steps - 1}
        >
          <View key="address" style={styles.page}>
            <SetupAddress ref={setupAddress} onCreateGroup={finishStep} />
          </View>
          <View key="permissions" style={styles.page}>
            <SetupPermissions ref={setupPermissions} />
          </View>
          <View key="interests" style={styles.page}>
            <SetupInterests
              ref={setupInterests}
              onInterestsChange={handleInterestsChange}
            />
          </View>
          <View key="items" style={styles.page}>
            <SetupItems
              ref={setupItems}
              items={items}
              selectedItems={selectedItems}
              onSelectItem={toggleSelectedItem}
              onGetItems={getGenericItems}
              itemsAvailable={!allItemsLoaded}
            />
          </View>
        </PagerView>
        <View pointerEvents="none" style={styles.paginationBar}>
          {Array.from({ length: steps }, (_, step) => (
            <View
              key={step}
              style={[styles.dot, step === index && styles.activeDot]}
            />
          ))}
        </View>
      </View>
      <SwiperBar
        showNext={index < lastIndex}
        showPrevious={canGoBack()}
        showFinish={index === lastIndex}
        onPressNext={finishStep}
        onPressPrevious={goToPreviousStep}
        onPressFinish={finishStep}
      />
      <SafeAreaBottom />
    </View>
  )
}

const mapStateToProps = state => {
  return {
    initialStep: state.user.registrationStep,
    inOpenArea: state.user.inOpenArea,
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  pages: {
    flex: 1,
  },
  pager: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  paginationBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: surface,
    height: swiperBarHeight,
  },
  dot: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    width: 8,
    height: 8,
    borderRadius: 4,
    margin: 3,
  },
  activeDot: {
    backgroundColor: primary,
  },
})

export default connect(mapStateToProps)(AccountSetup)
