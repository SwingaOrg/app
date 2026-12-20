import React, { Component } from 'react'
import { Platform, StyleSheet, TextInput, View } from 'react-native'

import { t } from '../../services/language'
import { Size, modify } from '../../style'
import { Icon } from '../Icon'

const inputHeight = 32

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    flex: 1,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: Size.M,
    alignItems: 'center',
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    height: inputHeight,
    paddingLeft: modify(12),
  },
  inputContainerAndroid: {
    backgroundColor: 'white',
  },
  inputContainerIOS: {
    borderRadius: 4,
    backgroundColor: 'lightgray',
  },
  iconContainer: {
    width: inputHeight,
    height: inputHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    height: inputHeight,
    marginVertical: 0,
    paddingVertical: 0,
    fontSize: 18,
  },
})

export class SearchBar extends Component {
  constructor(props) {
    super(props)
    this.input = null
    this.state = {
      input: this.props.value ? this.props.value : '',
      showClear: false,
    }
  }

  onChangeText = text => {
    if (this.props.onChangeText) {
      this.props.onChangeText(text)
    }

    this.setState({
      input: text,
      showClear: text.length > 0,
    })
  }

  clearInput = () => {
    if (this.input == null) return
    this.input.clear()
    this.setState({
      input: '',
      showClear: false,
    })
  }

  render() {
    const { style, value, onChangeText, ...otherProps } = this.props

    const iconColor = 'gray'
    const inputContainerStyle = {
      ...styles.inputContainer,
      ...(Platform.OS === 'android'
        ? styles.inputContainerAndroid
        : styles.inputContainerIOS),
    }

    const SearchIcon = <Icon name="search" color={iconColor} />

    const CancelIcon = (
      <Icon name="close" color={iconColor} onPress={this.clearInput} />
    )

    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={inputContainerStyle}>
            <TextInput
              {...otherProps}
              allowFontScaling={false}
              value={this.state.input}
              onChangeText={this.onChangeText}
              ref={inputRef => {
                this.input = inputRef
              }}
              style={styles.input}
              returnKeyType="search"
              placeholder={t('search')}
            />
            <View style={styles.iconContainer}>
              {this.state.showClear ? CancelIcon : SearchIcon}
            </View>
          </View>
        </View>
      </View>
    )
  }
}

export const SearchBarStyle = styles
