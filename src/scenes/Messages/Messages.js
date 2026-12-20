import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { connect } from 'react-redux'

import {
  Screen,
  Text,
  DataList,
  Indicator,
  Placeholder,
  RefreshControl,
} from '../../components'
import { getMessages, setMessages } from '../../redux'
import { Scripts, openConversation } from '../../scripts'
import { Api } from '../../services/api'
import HandshakeButton from '../../services/handshakes/components/HandshakeButton'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { sizes } from '../../style'
import { screenHeight, tabBarHeight } from '../../style/values'
import { android, mapScrolling } from '../../utils'

import IncomingConversation from './components/IncomingConversation'
import IncomingQuery from './components/IncomingQuery'
import OutgoingConversation from './components/OutgoingConversation'

const messagesPlaceholder = require('../../resources/images/placeholder-messages.png')

const Messages = ({
  finishedInitialLoading,
  isLoading,
  messages,
  messagesLength,
  meta,
  navigation,
}) => {
  const { top } = useSafeAreaInsets()
  const [isResponding, setResponding] = useState(false)
  const [isRefreshing, setRefreshing] = useState(false)
  const listRef = useRef()
  const scrollY = useRef(new Animated.Value(0)).current

  const goToConversation = async (queryId, correspondentId) => {
    Scripts.add(openConversation(queryId, correspondentId))
  }

  const mapThreads = useCallback(data => {
    const ids = {}

    return [...data]
      .filter(item => Boolean(item.query))
      .reduce((array, item) => {
        const index = ids[item.queryId]

        if (Number.isInteger(index) && index >= 0) {
          const updated = { ...array[index] }
          updated.additional = (updated.additional || []).concat([item])
          updated.unreadInConversation =
            (updated.unreadInConversation || 0) +
            (item.unreadInConversation || 0)
          array.splice(index, 1, updated)
        } else {
          array.push(item)
          ids[item.queryId] = array.length - 1
        }

        return array
      }, [])
  }, [])

  const sendResponse = async (queryId, status) => {
    if (isResponding) {
      return
    }

    setResponding(true)
    const response = await Api.post(`queries/${queryId}/responses`, { status })
    setResponding(false)

    if (response.ok) {
      Notices.show(t('messagesSentReply'))
      getMessages()
    } else if (response.status > 0) {
      Notices.showUnknownError()
    }
  }

  const refreshData = async () => {
    if (isLoading || isRefreshing) {
      return
    }

    setRefreshing(true)
    const response = await Api.get('me/conversations')
    setRefreshing(false)

    if (response.ok) {
      setMessages(response.data)
    } else if (response.status > 0) {
      Notices.showUnknownError()
    }
  }

  const renderRefresh = () => {
    return <RefreshControl refreshing={isRefreshing} onRefresh={refreshData} />
  }

  const renderMessage = ({ responseStatus, query, ...props }) => {
    const messageProps = {
      responseStatus,
      query,
      ...props,
    }

    if (query.youWere === 'recipient') {
      if (!responseStatus) {
        return (
          <IncomingQuery
            onResponse={sendResponse}
            style={styles.message}
            {...messageProps}
          />
        )
      } else {
        return (
          <IncomingConversation
            onOpenConversation={goToConversation}
            style={styles.message}
            {...messageProps}
          />
        )
      }
    } else {
      return (
        <OutgoingConversation
          onOpenConversation={goToConversation}
          style={styles.message}
          {...messageProps}
        />
      )
    }
  }

  const renderPlaceholder = () => {
    const title = t('messagesPlaceholderTitle')
    const description = t('messagesPlaceholderText')

    return (
      <Placeholder
        title={title}
        description={description}
        image={{ source: messagesPlaceholder, width: 250, height: 250 }}
        loading={!finishedInitialLoading}
        visible={true}
      />
    )
  }

  const renderHeader = () => {
    const headerStyle = StyleSheet.flatten([
      styles.listHeader,
      messagesLength > 0 && {
        marginBottom: sizes.L,
      },
    ])
    return (
      <View style={headerStyle}>
        <Text h1>{t('messagesTitle')}</Text>
        <Indicator loading={isLoading && finishedInitialLoading} />
      </View>
    )
  }

  useLayoutEffect(() => {
    if (messagesLength === 0) {
      getMessages()
    }
  }, [messagesLength])

  useEffect(() => {
    const unsubscribe = navigation.addListener('blur', () => {
      setTimeout(() => {
        listRef.current?.scrollToOffset.call(this, {
          offset: 0,
          animated: false,
        })
      }, 500)
    })

    return unsubscribe
  }, [navigation])

  return (
    <Screen name={'Messages'} scrollRef={scrollY}>
      <DataList
        ref={listRef}
        url={'me/conversations'}
        data={messages}
        dataMapper={mapThreads}
        meta={meta}
        keyExtractor={({ id }) => id.toString()}
        onScroll={mapScrolling(scrollY, false)}
        renderItem={({ item }) => renderMessage(item)}
        refreshControl={renderRefresh()}
        contentContainerStyle={[
          styles.listContent,
          { minHeight: screenHeight - tabBarHeight - (android ? top : 0) },
        ]}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderPlaceholder}
      />
      <HandshakeButton />
    </Screen>
  )
}

const mapStateToProps = state => {
  return {
    meta: state.messages.meta,
    messages: state.messages.data,
    messagesLength: state.messages.data?.length || 0,
    messagesLoading: state.messages.isLoading,
    finishedInitialLoading: state.messages.finishedInitialLoading,
    user: state.user,
  }
}

export default connect(mapStateToProps)(Messages)

const styles = StyleSheet.create({
  listHeader: {
    flexDirection: 'row',
    paddingHorizontal: sizes.M,
    justifyContent: 'space-between',
  },
  listContent: {
    paddingHorizontal: sizes.M,
  },
  message: {
    marginBottom: sizes.M,
  },
})
