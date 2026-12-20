import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Animated, StyleSheet, View, TextInput } from 'react-native'
import { connect } from 'react-redux'

import {
  Text,
  Input,
  Button,
  Modal,
  ListSelector,
  Indicator,
} from '../../../components'
import { getInterests } from '../../../redux'
import { Api } from '../../../services/api'
import { t } from '../../../services/language'
import { fonts, sizes } from '../../../style'
import { surface } from '../../../style/colors'
import { adapt } from '../../../utils'

import RecipientFilter from './RecipientFilter'
import RecipientStatus from './RecipientStatus'

const maxMessageLength = 250

const CustomRequestForm = ({
  distance,
  includeNeighbours,
  inOpenArea,
  interests,
  interestsFinishedLoading,
  interestsHasError,
  onChangeTitle,
  onChangeInterest,
  onChangeMessage,
  onRequestSent,
  onRequestError,
  selectedGroups,
  style,
  visible,
  ...props
}) => {
  const [buttonEnabled, setButtonEnabled] = useState(false)
  const [filters, setFilters] = useState({
    distance: 0.75,
    groups: [],
    includeNeighbours: true,
  })
  const [interest, setInterest] = useState()
  const [isLoading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [reachCount, setReachCount] = useState()
  const [showModal, setShowModal] = useState(false)
  const [title, setTitle] = useState('')

  const fade = useRef(new Animated.Value(interestsFinishedLoading ? 0 : 1))
  const inputTitle = useRef()
  const inputMessage = useRef()

  useEffect(() => {
    const status = Boolean(
      interest?.id &&
      title.trim().length > 1 &&
      message.trim().length > 3 &&
      typeof reachCount === 'number' &&
      reachCount > 0,
    )

    setButtonEnabled(status)
  }, [title, interest, message, reachCount])

  useEffect(() => {
    if (!interestsFinishedLoading) {
      getInterests()
    } else {
      Animated.timing(fade.current, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start()
    }
  }, [interestsFinishedLoading])

  useEffect(() => {
    if (typeof props.title === 'string') {
      setInterest(undefined)
      setMessage('')
      setTitle(props.title)
    }
  }, [props.title])

  const payload = useMemo(() => {
    return {
      distance:
        inOpenArea && filters.includeNeighbours ? filters.distance : null,
      interestId: interest?.id || null,
      groupIds: filters.groups,
      message: message.trim(),
      customItemTitle: title.trim(),
    }
  }, [
    filters.includeNeighbours,
    filters.distance,
    filters.groups,
    inOpenArea,
    interest,
    message,
    title,
  ])

  const sendRequest = async () => {
    if (isLoading) {
      return
    }

    setLoading(true)
    const response = await Api.post('queries?type=custom', payload)
    setLoading(false)

    if (!response.ok) {
      onRequestError(response)
    } else {
      onRequestSent()
    }

    return
  }

  const finishedTitleInput = () => {
    inputTitle.current.blur()

    if (!interest) {
      setShowModal(true)
    } else if (message.length === 0) {
      inputMessage.current.focus()
    }
  }

  const finishedInterestInput = () => {
    if (Boolean(interest) && message.length === 0) {
      setTimeout(() => {
        inputMessage.current.focus()
      }, 500)
    }
  }

  if (!visible) {
    return <></>
  }

  const indicatorStyle = StyleSheet.flatten([
    styles.loadingContainer,
    {
      opacity: fade.current,
    },
  ])

  return (
    <View style={[styles.container, style]}>
      <Input
        ref={inputTitle}
        value={title}
        placeholder={t('customWhatDoYouNeed')}
        onChangeText={setTitle}
        onSubmitEditing={finishedTitleInput}
        autoCapitalize={'sentences'}
        returnKeyType={'next'}
        maxLength={64}
        style={styles.input}
      />
      <Input
        value={interest?.title || ''}
        placeholder={t('customSelectCategory')}
        onPress={() => setShowModal(true)}
        style={styles.input}
      />
      <TextInput
        multiline
        ref={inputMessage}
        value={message}
        style={styles.message}
        placeholder={t('customMessage')}
        onChangeText={setMessage}
        blurOnSubmit={true}
        autoCapitalize={'sentences'}
        returnKeyType={'done'}
        maxLength={maxMessageLength}
        allowFontScaling={false}
      />
      <Text caption style={styles.requestLength}>
        {`${message.length} / ${maxMessageLength}`}
      </Text>
      <Text style={styles.targetTitle}>{t('requests.whomToAsk')}</Text>
      <RecipientFilter
        distance={distance}
        filterKey={'request'}
        includeNeighbours={includeNeighbours}
        renderNeighbours={inOpenArea}
        onChange={setFilters}
        selectedGroups={selectedGroups}
        visible={true}
      />
      {typeof interest?.id === 'number' && (
        <RecipientStatus
          groupIds={filters.groups}
          interestId={interest.id}
          onChange={setReachCount}
          distance={
            filters.includeNeighbours && inOpenArea ? filters.distance : null
          }
          style={styles.status}
          type={'custom'}
        />
      )}
      <View style={styles.footer}>
        <Button
          raised
          title={t('send')}
          style={styles.button}
          onPress={sendRequest}
          disabled={!buttonEnabled}
        />
      </View>
      <Modal visible={showModal} style={styles.modal}>
        <ListSelector
          title={t('customSelectCategory')}
          data={interests}
          initialValue={interest}
          onCancel={() => setShowModal(false)}
          onSelect={item => {
            setInterest(item)
            setShowModal(false)
            finishedInterestInput()
          }}
        />
      </Modal>
      <Animated.View
        pointerEvents={interestsFinishedLoading ? 'none' : 'box-only'}
        style={indicatorStyle}
      >
        <Indicator delay={0} />
      </Animated.View>
    </View>
  )
}

const mapStateToProps = state => {
  const filters = state.settings.filters?.request || {}

  return {
    interests: state.interests.data,
    interestsFinishedLoading: state.interests.finishedInitialLoading,
    interestsHasError: state.interests.hasError,
    distance: typeof filters.distance === 'number' ? filters.distance : 5,
    includeNeighbours: filters.includeNeighbours,
    inOpenArea: !!state.user.inOpenArea,
    selectedGroups: filters.groups || [],
  }
}

const styles = StyleSheet.create({
  message: {
    height: adapt(128),
    marginBottom: sizes.XS,
    padding: sizes.XS,
    paddingHorizontal: sizes.S,
    textAlignVertical: 'top',
    backgroundColor: surface,
  },
  requestLength: {
    alignSelf: 'flex-end',
    borderColor: 'rgba(0,0,0,0.25)',
    marginBottom: sizes.L,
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
  footer: {
    flex: 1,
    flexDirection: 'row',
  },
  button: {
    alignSelf: 'flex-end',
    marginTop: sizes.XL,
    marginBottom: sizes.M,
    marginLeft: sizes.M,
  },
  modal: {
    flex: 1,
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
  loadingContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: surface,
  },
})

export default connect(mapStateToProps)(CustomRequestForm)
