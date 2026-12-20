import { useHeaderHeight } from '@react-navigation/elements'
import React, { useCallback, useLayoutEffect, useState } from 'react'
import { StyleSheet, View, Text } from 'react-native'
import { connect } from 'react-redux'

import {
  Screen,
  ActionButton,
  HeaderActionButton,
  Button,
} from '../../components'
import { SEARCH_ITEMS, CREATE_ITEM } from '../../navigation/routes'
import { setUser, setInterests } from '../../redux'
import { Scripts, navigate } from '../../scripts'
import { Api } from '../../services/api'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { fonts, sizes } from '../../style'
import { transparent, onSurface } from '../../style/colors'
import {
  safeAreaBottom,
  screenPaddingHorizontal,
  screenPaddingVertical,
} from '../../style/values'
import { adapt, iPhoneX } from '../../utils'

const Items = ({ navigation, userItems, interests }) => {
  const headerHeight = useHeaderHeight()
  const [isLoading, setLoading] = useState(false)

  const goToSearch = useCallback(async () => {
    if (isLoading) {
      return
    }

    setLoading(true)
    const response = await Api.get('items?per_page=18')
    setLoading(false)

    if (response.ok) {
      Scripts.add(navigate(SEARCH_ITEMS, response.data))
    } else if (response.status > 0) {
      Notices.showUnknownError()
    }
  }, [isLoading])

  const goToCreate = useCallback(async () => {
    if (isLoading) {
      return
    }

    try {
      setLoading(true)

      if (interests?.length === 0) {
        const interestResponse = await Api.get('interests')

        if (interestResponse.ok) {
          setInterests(interestResponse.data)
        } else {
          throw interestResponse
        }
      }

      const response = await Api.get('items?scope=chosen-interests&per_page=18')

      if (response.ok) {
        setLoading(false)
        Scripts.add(navigate(CREATE_ITEM, response.data))
      } else {
        throw response
      }
    } catch (error) {
      setLoading(false)
      if (error?.status > 0) {
        Notices.showUnknownError()
      }
    }
  }, [interests, isLoading])

  const removeItem = async ({ id, title }) => {
    if (isLoading) {
      return
    }

    setLoading(true)
    const payload = {
      items: [id],
    }
    const response = await Api.delete('me/items', payload)
    setLoading(false)

    if (response.ok) {
      setUser({ items: response.data.items })
      Notices.show(`${t('itemsRemoved')} ${title}`)
    } else if (response.status > 0) {
      Notices.showUnknownError()
    }
  }

  const renderItem = ({ id, imageUrl, title }, index) => {
    return (
      <View key={index.toString()} style={styles.itemContainer}>
        <Text numberOfLines={1} style={styles.itemTitle}>
          {title}
        </Text>
        <ActionButton
          small
          color={transparent}
          icon={{ name: 'delete', color: onSurface }}
          onPress={() => removeItem({ id, title })}
          containerStyle={styles.itemButton}
        />
      </View>
    )
  }

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <HeaderActionButton
          icon={{ name: 'search' }}
          onPress={goToSearch}
          containerStyle={styles.search}
        />
      ),
    })
  }, [navigation, goToSearch])

  return (
    <Screen
      scrolling
      name={'User Items'}
      style={[
        styles.content,
        { paddingTop: screenPaddingVertical + headerHeight },
      ]}
    >
      <Text style={styles.title}>{t('itemsMine')}</Text>
      {userItems.map(renderItem)}
      <View style={styles.buttonContainer}>
        <Button
          plain
          title={t('itemsAdd')}
          icon={{ name: 'add' }}
          alignIcon={'right'}
          onPress={goToCreate}
        />
      </View>
    </Screen>
  )
}

const mapStateToProps = state => {
  return {
    interests: state.interests.data,
    userItems: state.user.items,
  }
}

export default connect(mapStateToProps)(Items)

const styles = StyleSheet.create({
  content: {
    paddingLeft: screenPaddingHorizontal,
    paddingRight: sizes.M,
  },
  title: {
    ...fonts.h2,
    marginBottom: sizes.L,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: adapt(48),
  },
  item: {
    flex: 1,
    height: adapt(48),
  },
  itemTitle: {
    ...fonts.body1,
    flex: 1,
    fontWeight: 'normal',
  },
  itemImageContainer: {
    width: adapt(48),
    height: adapt(48),
    borderRadius: adapt(48 / 2),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#e5e5e5',
  },
  itemImage: {
    width: adapt(40),
    height: adapt(40),
    resizeMode: 'contain',
  },
  itemButton: {
    position: 'relative',
    bottom: 0,
    right: 0,
    margin: 0,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: sizes.M,
    marginBottom: iPhoneX ? safeAreaBottom + sizes.M : screenPaddingVertical,
  },
  search: {
    right: -8,
  },
})
