import React, { useCallback, useEffect, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import {
  Input,
  Button,
  Modal,
  ListSelector,
  Text,
  Touchable,
} from '../../../components'
import { Api } from '../../../services/api'
import { t } from '../../../services/language'
import { sizes } from '../../../style'
import { surface, blackLightEmphasis } from '../../../style/colors'
import { cardPaddingHorizontal } from '../../../style/values'
import { adapt } from '../../../utils'

const maxTitleLength = 64

const ItemForm = ({
  interests,
  interest,
  title,
  onChangeTitle,
  onChangeInterest,
  onItemCreated,
  onItemError,
  style,
}) => {
  const [isLoading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [buttonEnabled, setButtonEnabled] = useState(false)

  const [suggestions, setSuggestions] = useState([])

  const inputTitle = useRef()
  const searchTimer = useRef()

  const getSuggestions = useCallback(async query => {
    if (query.length === 0) {
      setSuggestions([])
    }

    const response = await Api.get(`items?query=${query}&per_page=4`)
    if (response.ok) {
      setSuggestions(response.data.data)
    }
  }, [])

  const handleTitleChange = useCallback(
    value => {
      onChangeTitle(value)
      clearTimeout(searchTimer.current)

      const query = value.trim().toLowerCase()
      if (query.length > 0) {
        searchTimer.current = setTimeout(() => getSuggestions(query), 500)
      } else {
        setSuggestions([])
      }
    },
    [getSuggestions, onChangeTitle],
  )

  useEffect(() => {
    const status = Boolean(interest?.id && title.trim().length > 1)

    setButtonEnabled(status)
  }, [title, interest])

  const createItem = async input => {
    if (isLoading) {
      return
    }

    const payload = {
      interestId: input.interest?.id,
      title: input.title.trim(),
      isCommercial: false,
    }

    try {
      clearTimeout(searchTimer.current)
      setSuggestions([])

      setLoading(true)
      const response = await Api.post('items', payload)
      setLoading(false)

      if (!response.ok) {
        throw response
      } else {
        onItemCreated(response.data)
      }
    } catch (error) {
      setLoading(false)
      onItemError(error)
    }

    return
  }

  const finishedTitleInput = () => {
    inputTitle.current.blur()
    clearTimeout(searchTimer.current)
    setSuggestions([])
  }

  const renderSuggestion = item => {
    return (
      <Touchable
        key={item.id.toString()}
        onPress={() => createItem({ title: item.title, interest })}
      >
        <View style={styles.suggestion}>
          <Text numberOfLines={1} style={styles.suggestionTitle}>
            {item.title}
          </Text>
        </View>
      </Touchable>
    )
  }

  const suggestionsStyle = StyleSheet.flatten([
    styles.suggestions,
    {
      top: adapt(60),
    },
  ])

  return (
    <View style={[styles.container, style]}>
      <Input
        ref={inputTitle}
        value={title}
        placeholder={t('itemTitle')}
        onChangeText={handleTitleChange}
        onSubmitEditing={finishedTitleInput}
        blurOnSubmit={true}
        autoCapitalize={'sentences'}
        returnKeyType={'next'}
        maxLength={maxTitleLength}
        style={styles.input}
      />
      <Input
        value={interest?.title || ''}
        placeholder={t('itemSelectCategory')}
        onPress={() => setShowModal(true)}
        style={styles.input}
      />
      <View style={styles.footer}>
        <Button
          raised
          title={t('itemAdd')}
          style={styles.button}
          onPress={() => createItem({ title, interest })}
          disabled={!buttonEnabled}
        />
      </View>
      <Modal visible={showModal} style={styles.modal}>
        <ListSelector
          title={t('itemSelectCategory')}
          data={interests}
          initialValue={interest}
          onCancel={() => setShowModal(false)}
          onSelect={item => {
            onChangeInterest(item)
            setShowModal(false)
          }}
        />
      </Modal>
      {suggestions.length > 0 && (
        <View style={suggestionsStyle}>
          {suggestions.map(renderSuggestion)}
        </View>
      )}
    </View>
  )
}

export default ItemForm

const styles = StyleSheet.create({
  suggestions: {
    position: 'absolute',
    width: '100%',
    borderColor: blackLightEmphasis,
    borderWidth: 1,
    borderRadius: adapt(2),
    backgroundColor: surface,
    zIndex: 1,
  },
  suggestion: {
    flexDirection: 'row',
    height: adapt(48),
    alignItems: 'center',
    paddingHorizontal: cardPaddingHorizontal,
  },
  suggestionTitle: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  button: {
    alignSelf: 'flex-end',
    marginBottom: sizes.M,
    marginLeft: sizes.M,
  },
  modal: {
    flex: 1,
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
})
