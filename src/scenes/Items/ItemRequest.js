import { useHeaderHeight } from '@react-navigation/elements'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'
import { connect } from 'react-redux'

import {
  HeaderActionButton,
  ModalActions,
  Screen,
  Text,
} from '../../components'
import { Navigation } from '../../navigation'
import { REPORT } from '../../navigation/routes'
import { getMessages } from '../../redux'
import { Api } from '../../services/api'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { fonts, sizes } from '../../style'
import { secondary, secondaryDark, surface } from '../../style/colors'
import {
  screenPaddingHorizontal,
  screenPaddingVertical,
} from '../../style/values'
import { adapt } from '../../utils'

import RecipientFilter from './components/RecipientFilter'
import RecipientStatus from './components/RecipientStatus'

const maxLength = 250

const ItemRequest = ({
  distance,
  includeNeighbours,
  inOpenArea,
  navigation,
  route: {
    params: { itemId, itemTitle, receiver, receiverCount, recipients },
  },
  selectedGroups,
}) => {
  const headerHeight = useHeaderHeight()
  const [error, setError] = useState()
  const [filters, setFilters] = useState({
    distance: 0.75,
    groups: [],
    includeNeighbours: true,
  })
  const [isLoading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [messageLength, setMessageLength] = useState(0)
  const [reachCount, setReachCount] = useState()

  const input = useRef()

  const getLength = () => {
    return `${messageLength} / ${maxLength}`
  }

  const payload = useMemo(() => {
    return {
      distance:
        inOpenArea && filters.includeNeighbours ? filters.distance : null,
      groupIds: filters.groups,
      itemId,
      message,
      recipients:
        inOpenArea && filters.includeNeighbours
          ? recipients
              .filter(r => r.distance < filters.distanceKilometer)
              .map(r => r.userId)
          : [],
      type: 'generic',
    }
  }, [inOpenArea, itemId, message, recipients, filters])

  useEffect(() => {
    setMessageLength(message.length)
  }, [message])

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <HeaderActionButton
          icon={{ name: 'more-vert' }}
          onPress={reportItem}
          containerStyle={styles.menu}
        />
      ),
    })
  }, [navigation, reportItem])

  const reportItem = useCallback(() => {
    navigation.replace(REPORT, {
      id: itemId,
      title: itemTitle,
      type: 'item',
    })
  }, [itemId, itemTitle, navigation])

  const sendRequest = useCallback(async () => {
    input.current.blur()

    if (isLoading) {
      return
    }

    setLoading(true)
    const response = await Api.post('queries', payload)
    setLoading(false)

    if (response.ok) {
      getMessages()
      Navigation.goBack()
      Notices.show(t('requestModalSent'))
    } else if (
      response?.data?.error?.message === 'Similar active request already exists'
    ) {
      setError(t('requestModalAlreadyActive'))
    } else if (response.status > 0) {
      Notices.showUnknownError()
    }
  }, [isLoading, payload])

  return (
    <>
      <Screen
        scrolling
        name={'Item Request'}
        style={[
          styles.container,
          { paddingTop: screenPaddingVertical + headerHeight },
        ]}
      >
        <View style={styles.content}>
          <Text style={styles.title}>
            {t('actions.borrow', { item: itemTitle.toLowerCase() })}
          </Text>
          <TextInput
            multiline
            ref={input}
            value={message}
            maxLength={maxLength}
            placeholder={t('requestModalPlaceholder')}
            onChangeText={setMessage}
            autoCapitalize={'sentences'}
            allowFontScaling={false}
            style={styles.input}
          />
          <Text style={styles.length}>{getLength()}</Text>
          {error && <Text style={styles.error}>{error}</Text>}
          <Text style={styles.targetTitle}>{t('requests.whomToAsk')}</Text>
          <Text style={styles.targetDescription}>
            {t('requests.willBeSentTo', { item: itemTitle.toLowerCase() })}
            {'.'}
          </Text>
          <RecipientFilter
            distance={distance}
            filterKey={'request'}
            includeNeighbours={includeNeighbours}
            renderNeighbours={inOpenArea}
            onChange={setFilters}
            selectedGroups={selectedGroups}
            visible={true}
          />
          <RecipientStatus
            groupIds={filters.groups}
            itemId={itemId}
            onChange={setReachCount}
            distance={
              filters.includeNeighbours && inOpenArea ? filters.distance : null
            }
            style={styles.status}
            type={'generic'}
          />
        </View>
        <ModalActions
          acceptTitle={t('requestModalSend')}
          onAccept={sendRequest}
          dismissTitle={t('cancel')}
          onDismiss={Navigation.goBack}
          disabled={
            typeof reachCount !== 'number' ||
            reachCount < 1 ||
            messageLength < 1 ||
            messageLength >= maxLength ||
            error
          }
          style={styles.actions}
        />
      </Screen>
    </>
  )
}

const mapStateToProps = state => {
  const filters = state.settings.filters?.request || {}

  return {
    distance: typeof filters.distance === 'number' ? filters.distance : 5,
    includeNeighbours: filters.includeNeighbours,
    inOpenArea: !!state.user?.inOpenArea,
    selectedGroups: filters.groups || [],
  }
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: surface,
  },
  content: {
    paddingHorizontal: screenPaddingHorizontal,
  },
  title: {
    ...fonts.h2,
    color: secondaryDark,
    marginBottom: sizes.L,
  },
  info: {
    ...fonts.body2,
    marginBottom: sizes.L,
  },
  error: {
    ...fonts.body2,
    color: secondary,
    marginBottom: sizes.L,
  },
  input: {
    height: adapt(128),
    marginBottom: sizes.XS,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.25)',
    padding: sizes.XS,
    paddingHorizontal: sizes.S,
    textAlignVertical: 'top',
  },
  length: {
    ...fonts.caption,
    alignSelf: 'flex-end',
    borderColor: 'rgba(0,0,0,0.25)',
    marginBottom: sizes.M,
  },
  targetTitle: {
    ...fonts.body2,
    fontWeight: 'bold',
    marginBottom: sizes.S,
  },
  targetDescription: {
    ...fonts.body2,
    marginBottom: sizes.M,
  },
  status: {
    marginTop: sizes.L,
    marginBottom: sizes.M,
  },
  actions: {
    paddingHorizontal: sizes.M,
  },
  menu: {
    right: -8,
  },
})

export default connect(mapStateToProps)(ItemRequest)
