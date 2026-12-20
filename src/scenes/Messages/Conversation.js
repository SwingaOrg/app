import { useHeaderHeight } from '@react-navigation/elements'
import React, {
  useLayoutEffect,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Linking,
  StyleSheet,
  TextInput,
  View,
} from 'react-native'
import ImagePicker from 'react-native-image-crop-picker'
import { connect } from 'react-redux'

import {
  Icon,
  Screen,
  Text,
  UserItem,
  Placeholder,
  SafeAreaBottom,
  UserModal,
  HeaderActionButton,
  FadingModal,
  PopUpView,
  Button,
  ModalActions,
} from '../../components'
import { showInfoModal } from '../../modals'
import { REPORT } from '../../navigation/routes'
import { getMessages } from '../../redux'
import { Api } from '../../services/api'
import { t as Localizer, t } from '../../services/language'
import { Notices } from '../../services/notices'
import { StateMonitor } from '../../services/stateMonitor'
import { sizes } from '../../style'
import {
  blackDisabled,
  primary,
  surface,
  background,
  onSurface,
  white,
} from '../../style/colors'
import { cardPaddingVertical, cardPaddingHorizontal } from '../../style/values'
import { adapt, matches, iOS, createQuery, delay } from '../../utils'

import AutoSizedImage from './components/AutoSizedImage'
import IncomingImageMessage from './components/IncomingImageMessage'
import IncomingMessage from './components/IncomingMessage'
import OutgoingImageMessage from './components/OutgoingImageMessage'
import OutgoingMessage from './components/OutgoingMessage'
import SystemMessage from './components/SystemMessage'

const chatPlaceholder = require('../../resources/images/placeholder-conversation.png')

const Conversation = ({ navigation, route, user }) => {
  const headerHeight = useHeaderHeight()
  const interval = useRef(false)
  const sendingTimer = useRef(null)

  const attachTimer = useRef(null)
  const attachMethod = useRef(null)

  const [isSending, setSending] = useState(false)
  const [showSending, setShowSending] = useState(false)
  const [sendEnabled, setSendEnabled] = useState(false)
  const [input, setInput] = useState('')

  const [messages, setMessages] = useState(route.params.data)
  const [meta, setMeta] = useState(route.params.meta)
  const [nextHistory, setNextHistory] = useState(1)

  const [queryId] = useState(route.params.meta.query.id)
  const [correspondent, setCorrespondent] = useState(
    route.params.meta.correspondent,
  )
  const [correspondentId] = useState(route.params.meta.correspondent.id)

  const [modalUser, setModalUser] = useState(null)

  const [attachEnabled, setAttachEnabled] = useState(false)

  const [showPickerModal, setShowPickerModal] = useState(false)
  const [image, setImage] = useState(null)

  const setAttachTimer = () => {
    clearTimeout(attachTimer.current)
    if (attachMethod.current) {
      attachTimer.current = setTimeout(() => attach(attachMethod.current), 750)
    }
  }

  const handleUserChanges = useCallback(
    async changes => {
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
            setCorrespondent(prev => ({ ...prev, blocked: true }))
            break
          case 'unblocked':
            setCorrespondent(prev => ({ ...prev, blocked: false }))
            break
          case 'report':
            navigation.replace(REPORT, {
              id: change.user.id,
              title:
                change.user?.displayName ||
                `${change.user?.firstname || change.user?.lastname}`,
              type: 'user',
            })
            return
        }
      }
    },
    [navigation],
  )

  const updateConversation = useCallback(async () => {
    const url = `me/conversations/${correspondentId}/${queryId}?order=DESC`
    const response = await Api.get(url)

    if (response.ok) {
      const { data, meta: newMeta } = response.data

      setMeta(prev => {
        return !matches(newMeta, prev, [
          'currentPage',
          'totalPages',
          'totalCount',
        ])
          ? newMeta
          : prev
      })

      setMessages(prev => {
        const prevIds = prev.map(({ id }) => id)
        const newMessages = data.filter(({ id }) => !prevIds.includes(id))
        return newMessages.length > 0
          ? [...prev, ...newMessages].sort((a, b) => b.id - a.id)
          : prev
      })
    } else if (response.status > 0) {
      Notices.showUnknownError()
    }
  }, [correspondentId, queryId])

  const getHistory = useCallback(async () => {
    if (nextHistory >= meta.totalPages) {
      return
    }

    const baseUrl = `me/conversations/${correspondentId}/${queryId}?order=DESC`
    const url = createQuery(baseUrl, { page: nextHistory })
    const response = await Api.get(url)

    if (response.ok) {
      const { data } = response.data

      const ids = messages.map(({ id }) => id)
      const newMessages = data.filter(({ id }) => !ids.includes(id))
      const sortedMessages = [...messages, ...newMessages].sort(
        (a, b) => b.id - a.id,
      )
      if (!matches(sortedMessages, messages, ['id'])) {
        setMessages(sortedMessages)
      }
      setNextHistory(nextHistory + 1)
    } else if (response.status > 0) {
      Notices.showUnknownError()
    }
  }, [messages, meta, correspondentId, queryId, nextHistory])

  useLayoutEffect(() => {
    const isSender = route.params.meta.query?.userId === user.id

    const companyName = route.params.meta.correspondent?.companyName
    const isCompany = Boolean(companyName)

    const itemTitle = route.params.meta.query?.item?.title || 'Okänt'
    const prefix = isCompany ? t('rent') : isSender ? t('borrow') : t('lend')

    const title = `${prefix} ${itemTitle}`

    navigation.setOptions({
      headerBackButtonDisplayMode: 'minimal',
      headerTitleAlign: 'center',
      title,
      headerRight: () => (
        <HeaderActionButton
          icon={{ name: 'more-vert' }}
          onPress={() => setModalUser(correspondent)}
          containerStyle={styles.menu}
        />
      ),
    })
  }, [correspondent, navigation, route, user])

  useEffect(() => {
    console.tron.log('Mounting Conversation')
    clearInterval(interval.current)
    interval.current = setInterval(updateConversation, 10000)

    StateMonitor.addBlurListener('Conversation', () => {
      clearInterval(interval.current)
    })

    StateMonitor.addFocusListener('Conversation', secondsPassed => {
      if (secondsPassed > 5) {
        updateConversation()
      }
      clearInterval(interval.current)
      interval.current = setInterval(updateConversation, 10000)
    })

    return () => {
      console.tron.log('Unmounting Conversation')
      clearInterval(interval.current)
      StateMonitor.removeBlurListener('Conversation')
      StateMonitor.removeFocusListener('Conversation')
      getMessages()
    }
  }, [updateConversation])

  useEffect(() => {
    setSendEnabled(
      (input.trim().length > 0 || image !== null) && !correspondent.blocked,
    )
  }, [correspondent, image, input])

  useEffect(() => {
    setAttachEnabled(!correspondent.blocked)
  }, [correspondent])

  useEffect(() => {
    clearTimeout(sendingTimer.current)

    if (isSending) {
      sendingTimer.current = setTimeout(() => {
        setShowSending(true)
      }, 750)
    } else {
      setShowSending(false)
    }

    return () => clearTimeout(sendingTimer.current)
  }, [isSending])

  useEffect(() => {
    return () => {
      clearTimeout(attachTimer.current)
    }
  }, [])

  const attach = async method => {
    attachMethod.current = null
    const pickerAction = method === 'camera' ? takePhoto : pickImage

    pickerAction()
      .then(result => {
        if (result?.code === 'E_NO_LIBRARY_PERMISSION') {
          showInfoModal({
            title: Localizer('permissions.title', { part: 'foton' }),
            text: Localizer('permissions.text', { part: 'ditt fotogalleri' }),
            buttonTitle: Localizer('cancel'),
            acceptTitle: Localizer('permissions.openSettings'),
            onAccept: async () => await Linking.openSettings(),
          })
          return
        } else if (result?.code === 'E_PICKER_CANCELLED') {
          return
        } else {
          setImage(result)
        }
      })
      .catch(() => {
        Notices.showUnknownError()
      })
  }

  const takePhoto = async () => {
    return await ImagePicker.openCamera({
      includeBase64: true,
      compressImageMaxHeight: 1024,
      compressImageMaxWidth: 1024,
      compressImageQuality: 0.8,
      mediaType: 'photo',
    }).catch(error => {
      return error
    })
  }

  const pickImage = async () => {
    return await ImagePicker.openPicker({
      includeBase64: true,
      compressImageMaxHeight: 1024,
      compressImageMaxWidth: 1024,
      compressImageQuality: 0.8,
      mediaType: 'photo',
    }).catch(error => {
      return error
    })
  }

  const sendMessage = async () => {
    if (isSending) {
      return
    }

    const payload = {
      queryId: queryId,
      correspondentId: correspondent.id,
      data: {
        text: input,
        images: [],
      },
    }

    if (image) {
      const { data } = image
      payload.data.images.push(data)
    }

    setSending(true)
    const response = await Api.post(`me/messages`, { payload })

    if (response.ok) {
      clearInterval(interval.current)
      await updateConversation()
      interval.current = setInterval(updateConversation, 10000)
      setInput('')
      setImage(null)
    } else if (response.status > 0) {
      Notices.showUnknownError()
    }

    setSending(false)
  }

  const removeAttachment = () => {
    setImage(null)
  }

  const renderImagePreview = () => {
    return (
      <View style={styles.imageAttachContainer}>
        <View style={styles.imagePreviewContainer}>
          <AutoSizedImage
            style={styles.imagePreview}
            source={{ uri: `data:image/png;base64,${image.data}` }}
          />
          <View style={styles.imagePreviewRemove}>
            <Icon
              name={'clear'}
              color={onSurface}
              onPress={!isSending && removeAttachment}
            />
          </View>
        </View>
      </View>
    )
  }

  const renderMessage = item => {
    const { id, body, images, createdAt, youWere, system } = item

    if (youWere === 'sender') {
      if (system) {
        return (
          <SystemMessage
            id={id}
            body={body}
            date={createdAt}
            style={styles.message}
          />
        )
      } else if (Array.isArray(images) && images.length > 0) {
        return <OutgoingImageMessage item={item} style={styles.message} />
      } else {
        return (
          <OutgoingMessage
            id={id}
            body={body}
            date={createdAt}
            style={styles.message}
          />
        )
      }
    } else if (youWere === 'recipient') {
      if (system) {
        return (
          <SystemMessage
            id={id}
            body={body}
            date={createdAt}
            style={styles.message}
          />
        )
      } else {
        return Array.isArray(images) && images.length > 0 ? (
          <IncomingImageMessage item={item} style={styles.message} />
        ) : (
          <IncomingMessage
            id={id}
            body={body}
            date={createdAt}
            style={styles.message}
          />
        )
      }
    } else {
      return (
        <View>
          <Text>{body}</Text>
        </View>
      )
    }
  }

  const renderPlaceholder = () => {
    return (
      messages.filter(msg => msg.youWere === 'sender').length < 1 && (
        <View style={styles.placeholder}>
          <Placeholder
            description={`${t('conversationAgreement')}`}
            image={{
              source: chatPlaceholder,
              width: adapt(240),
              height: adapt(240),
            }}
            title={t('conversationMessage')}
            visible={true}
            style={{ paddingBottom: sizes.XXL }}
          />
        </View>
      )
    )
  }

  return (
    <Screen name={'Conversation'}>
      <View style={[styles.header, { paddingTop: headerHeight }]}>
        <UserItem
          user={correspondent}
          avatarsizes={48}
          spacing={8}
          style={styles.headerUser}
        />
      </View>
      <KeyboardAvoidingView
        style={styles.content}
        behavior={'padding'}
        enabled={iOS}
        keyboardVerticalOffset={0}
      >
        <View style={styles.listContainer}>
          <FlatList
            inverted
            data={messages}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => renderMessage(item)}
            keyExtractor={({ id }) => id.toString()}
            onEndReached={getHistory}
            ListHeaderComponent={renderPlaceholder}
          />
        </View>

        {!!image && renderImagePreview()}

        <View style={styles.inputContainer}>
          <View style={styles.attachButton}>
            <Icon
              name="add"
              size={adapt(32)}
              color={primary}
              disabled={isSending || correspondent.blocked}
              onPress={
                attachEnabled &&
                (() => {
                  clearTimeout(attachTimer.current)
                  setShowPickerModal(true)
                })
              }
            />
          </View>
          <TextInput
            allowFontScaling={false}
            autoCapitalize={'sentences'}
            editable={!correspondent.blocked}
            multiline={true}
            onChangeText={setInput}
            onSubmitEditing={sendMessage}
            placeholder={t('conversationMessage')}
            returnKeyType={'done'}
            style={styles.input}
            value={input}
          />
          <View style={styles.sendButton}>
            {showSending ? (
              <ActivityIndicator size={'small'} color={primary} />
            ) : (
              <Icon
                name="send"
                size={adapt(32)}
                color={sendEnabled ? primary : blackDisabled}
                disabled={correspondent.blocked}
                onPress={sendEnabled && sendMessage}
              />
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
      <SafeAreaBottom />
      <UserModal
        onChange={handleUserChanges}
        onDisappear={() => setModalUser(null)}
        user={modalUser}
      />
      <FadingModal
        visible={showPickerModal}
        onAp
        onDisappear={setAttachTimer}
        onDismiss={() => setShowPickerModal(false)}
      >
        <PopUpView visible={showPickerModal} style={styles.pickerContainer}>
          <View style={styles.pickerContent}>
            <Text h2 style={styles.pickerTitle}>
              {t('conversation.addImage')}
            </Text>
            <Button
              plain
              title={t('conversation.takePhoto')}
              onPress={() => {
                setShowPickerModal(false)
                attachMethod.current = 'camera'
              }}
              icon={{ name: 'photo-camera' }}
            />
            <Button
              plain
              title={t('conversation.pickFromGallery')}
              onPress={() => {
                attachMethod.current = 'picker'
                setShowPickerModal(false)
              }}
              icon={{ name: 'photo' }}
            />
          </View>
          <ModalActions
            dismissTitle={t('cancel')}
            onDismiss={() => setShowPickerModal(false)}
          />
        </PopUpView>
      </FadingModal>
    </Screen>
  )
}

const mapStateToProps = state => {
  return {
    user: state.user,
  }
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: surface,
  },
  content: {
    flex: 1,
  },

  header: {
    width: '100%',
    paddingBottom: sizes.M,
    paddingLeft: sizes.M,
    backgroundColor: background,
    borderBottomWidth: iOS ? 1 : 0,
    borderColor: 'rgba(0,0,0,0.1)',
    elevation: 4,
    zIndex: 1,
  },
  headerUser: {
    marginTop: sizes.S,
  },

  listContainer: {
    flex: 1,
  },
  list: {
    flex: 1,
    backgroundColor: surface,
  },
  listContent: {
    paddingHorizontal: sizes.M,
  },
  message: {
    marginBottom: sizes.M,
  },

  placeholder: {
    alignItems: 'center',
  },
  placeholderImage: {
    resizeMode: 'contain',
  },

  inputContainer: {
    flexDirection: 'row',
    width: '100%',
    minHeight: 56,
    paddingLeft: sizes.M,
    alignItems: 'center',
    backgroundColor: surface,
    borderColor: 'rgba(0,0,0,0.1)',
    borderTopWidth: 1,
    elevation: 1,
  },
  input: {
    flex: 1,
    lineHeight: adapt(20),
    paddingBottom: adapt(12),
  },
  sendButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachButton: {
    width: 48,
    height: 48,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  menu: {
    right: -8,
  },

  imageAttachContainer: {
    flexDirection: 'row',
    width: '100%',
    padding: sizes.M,
    backgroundColor: surface,
  },
  imagePreviewContainer: {
    //
  },
  imagePreview: {
    width: 100,
    resizeMode: 'cover',
  },
  imagePreviewRemove: {
    position: 'absolute',
    top: 8,
    right: 8,
    borderRadius: 12,
    backgroundColor: surface,
  },

  pickerContainer: {
    backgroundColor: white,
    paddingHorizontal: 0,
    marginHorizontal: sizes.XXL,
    borderRadius: 8,
  },
  pickerContent: {
    paddingTop: cardPaddingVertical,
    paddingHorizontal: cardPaddingHorizontal,
    paddingBottom: cardPaddingVertical,
  },
  pickerTitle: {
    marginBottom: sizes.L,
  },
})

export default connect(mapStateToProps)(Conversation)
