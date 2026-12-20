import React, { Component } from 'react'
import { FlatList, StyleSheet, View, ActivityIndicator } from 'react-native'

import { t } from '../services/language'
import { fonts } from '../style'
import { secondary, surface } from '../style/colors'
import { cardPaddingHorizontal } from '../style/values'
import { adapt } from '../utils'

import { ModalActions } from './ModalActions'
import { RadioButton } from './RadioButton'
import { Text } from './Text'

export class ListSelector extends Component {
  constructor(props) {
    super(props)
    this.state = {
      selected: null,
    }
  }

  static getDerivedStateFromProps(props, state) {
    if (state.selected || !props.initialValue) {
      return null
    }

    return {
      ...state,
      selected: props.initialValue,
    }
  }

  extractKey = item => {
    return typeof this.props.keyExtractor === 'function'
      ? this.props.keyExtractor(item)
      : item.id.toString()
  }

  extractValue = item => {
    return this.props.valueExtractor === 'function'
      ? this.props.valueExtractor(item)
      : item.id
  }

  extractLabel = item => {
    if (typeof this.props.labelExtractor === 'function') {
      return this.props.labelExtractor(item)
    } else {
      return item.name || item.title || 'Label'
    }
  }

  selectItem = item => {
    this.setState({ selected: item })
  }

  itemIsSelected = item => {
    return !this.state.selected
      ? false
      : this.extractValue(item) === this.extractValue(this.state.selected)
  }

  handleEndReached = () => {
    if (typeof this.props.onEndReached === 'function') {
      return this.props.onEndReached()
    }
  }

  renderItem = ({ item }) => {
    if (typeof this.props.renderItem === 'function') {
      return this.props.renderItem(item)
    }

    return (
      <RadioButton
        style={styles.item}
        textStyle={fonts.body1}
        title={this.extractLabel(item)}
        checked={this.itemIsSelected(item)}
        checkedColor={secondary}
        uncheckedColor={secondary}
        iconSize={adapt(24)}
        onPress={() => this.selectItem(item)}
      />
    )
  }

  renderListFooter = () => {
    if (this.props.ListFooterComponent) {
      return typeof this.props.ListFooterComponent === 'function'
        ? this.props.ListFooterComponent()
        : this.props.ListFooterComponent
    } else if (!this.props.isLoading) {
      return null
    }

    return (
      <View style={styles.listFooter}>
        <ActivityIndicator color={secondary} size={'small'} />
      </View>
    )
  }

  render() {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text h2>{this.props.title || t('select')}</Text>
        </View>
        <FlatList
          style={styles.list}
          data={this.props.data}
          extraData={this.state.selected}
          renderItem={this.renderItem}
          keyExtractor={this.extractKey}
          onEndReached={this.handleEndReached}
          ListFooterComponent={this.renderListFooter}
        />
        <ModalActions
          disabled={!this.state.selected}
          tintColor={secondary}
          dismissTitle={t('cancel')}
          onDismiss={this.props.onCancel}
          acceptTitle={t('select')}
          onAccept={() => this.props.onSelect(this.state.selected)}
        />
      </View>
    )
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: surface,
  },
  header: {
    height: adapt(56),
    justifyContent: 'center',
    paddingHorizontal: cardPaddingHorizontal,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    height: adapt(56),
    paddingHorizontal: adapt(8),
  },
  listFooter: {
    width: '100%',
    height: adapt(56),
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    flex: 1,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(0,0,0,0.25)',
  },
  item: {
    height: adapt(56),
    paddingLeft: adapt(12),
  },
})
