import React, { Component } from 'react'
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native'

import { FORM_ITEM_INPUT_HEIGHT, FORM_ITEM_ERROR_COLOR } from './constants'
import { FormItemStyle as styles } from './style'

export class FormItem extends Component {
  constructor(props) {
    super(props)
    this.inputRef = React.createRef()
    this.state = {
      value: this.props.initialValue ? this.props.initialValue : '',
      error: null,
    }
  }

  focus = () => {
    this.inputRef.current?.focus()
  }

  blur = () => {
    if (this.inputRef.current) {
      console.tron.log('blur()')
      this.inputRef.current.blur()
    }
  }

  getValue = () => {
    return this.state.value
  }

  setValue = text => {
    if (typeof text !== 'string') return
    this.setState(prevState => ({
      ...prevState,
      value: text,
      error: null,
    }))
  }

  onChangeText(text) {
    if (typeof this.props.onChangeText === 'function') {
      this.props.onChangeText(text)
    }
    this.setState(prevState => ({
      ...prevState,
      value: text,
      error: null,
    }))
  }

  setError = error => {
    this.setState(prevState => ({
      ...prevState,
      error: error,
    }))
  }

  clearError = () => {
    this.setError(null)
  }

  // Compares state value using validator property
  validate = () => {
    if (this.props.validator == null) return null

    const validationError = this.props.validator(this.state.value)
    if (validationError) {
      this.setError(validationError)
      return null
    } else {
      this.clearError()
      return this.state.value
    }
  }

  render() {
    const hasError = this.state.error != null

    // Merge default component style with custom styles
    const containerStyle = StyleSheet.flatten([
      styles.container,
      this.props.style,
    ])

    const Label = () => {
      if (this.props.hasOwnProperty('no-label')) return null
      const labelText = this.props.label || this.props.placeholder

      return (
        <View style={styles.labelContainer}>
          <Text
            style={[
              styles.labelText,
              hasError ? { color: FORM_ITEM_ERROR_COLOR } : null,
            ]}
          >
            {this.state.value.length > 0 &&
            !this.props.hasOwnProperty('hide-label')
              ? labelText
              : ''}
          </Text>
        </View>
      )
    }

    const { onSubmitEditing, returnKeyType, onPress } = this.props
    const Input = (
      <View style={styles.inputContainer}>
        <TextInput
          ref={this.inputRef}
          returnKeyType={returnKeyType || 'next'}
          blurOnSubmit={returnKeyType === 'done'}
          autoCapitalize="none"
          autoCorrect={false}
          allowFontScaling={false}
          {...this.props}
          style={styles.inputText}
          value={this.state.value}
          onChangeText={input => this.onChangeText(input)}
          onSubmitEditing={onSubmitEditing}
          underlineColorAndroid={'transparent'}
        />
      </View>
    )

    const Validation = () => {
      if (this.props.hasOwnProperty('hide-error')) return null

      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {hasError ? this.state.error : ''}
          </Text>
        </View>
      )
    }

    const TouchableOverlay = () => {
      if (typeof onPress !== 'function') return null

      return (
        <TouchableWithoutFeedback onPress={onPress}>
          <View style={styles.touchable} />
        </TouchableWithoutFeedback>
      )
    }

    const styleContentTop = [
      styles.contentTop,
      Label
        ? {}
        : {
            height: FORM_ITEM_INPUT_HEIGHT,
          },
    ]

    return (
      <View style={containerStyle}>
        <View
          style={[
            styleContentTop,
            hasError ? { borderBottomColor: FORM_ITEM_ERROR_COLOR } : null,
          ]}
        >
          <Label />
          {Input}
          <TouchableOverlay />
        </View>

        <View style={styles.contentBottom}>
          <Validation />
        </View>
      </View>
    )
  }
}
