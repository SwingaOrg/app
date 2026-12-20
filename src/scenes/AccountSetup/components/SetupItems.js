import { useHeaderHeight } from '@react-navigation/elements'
import React, { Component, forwardRef } from 'react'
import { StyleSheet, View, Animated } from 'react-native'
import { connect } from 'react-redux'

import { Button, GridList, Screen, Text, Indicator } from '../../../components'
import { showInfoModal } from '../../../modals'
import { Api } from '../../../services/api'
import { t } from '../../../services/language'
import { Notices } from '../../../services/notices'
import { sizes } from '../../../style'
import {
  screenPaddingVertical,
  screenPaddingHorizontal,
} from '../../../style/values'
import { adapt } from '../../../utils'

import { Item } from './Item'

class SetupItems extends Component {
  constructor(props) {
    super(props)
    this.state = {
      isLoading: false,
      seenItemPrompt: false,
    }

    this.scrollY = new Animated.Value(0)
  }

  showItemPrompt = () => {
    this.setState({ seenItemPrompt: true })
    showInfoModal({
      title: t('setupItemsNoneSelected'),
      text: [
        t('setupItemsConfirmNoneA'),
        t('setupItemsConfirmNoneB'),
        t('setupItemsConfirmNoneC'),
      ],
      buttonTitle: t('close'),
    })
  }

  submit = async () => {
    const items = this.props.selectedItems

    if (items.length === 0 && !this.state.seenItemPrompt) {
      this.showItemPrompt()
      throw new Error('No items selected')
    }

    const response = await Api.post('me/items', { items })
    if (response.ok) {
      return {
        items: response.data.items,
      }
    } else {
      if (response.status > 0) {
        Notices.showConnectionError()
      }
      throw response
    }
  }

  getItems = async () => {
    if (this.state.isLoading) {
      return
    }

    try {
      this.setState({ isLoading: true })
      await this.props.onGetItems({ reset: false })
    } catch {
      Notices.showConnectionError()
    }
    this.setState({ isLoading: false })
  }

  renderItem = ({ id, title, imageUrl }) => {
    return (
      <Item
        id={id}
        title={title}
        imageUrl={imageUrl}
        imageStyle={styles.image}
        imageResizeMode={'contain'}
        onPress={() => this.props.onSelectItem(id)}
        selected={this.props.selectedItems.includes(id)}
        selectedStyle={styles.selectedItem}
      />
    )
  }

  renderHeader = () => {
    return (
      <View
        style={[
          styles.titleContainer,
          { paddingTop: screenPaddingVertical + this.props.headerHeight },
        ]}
      >
        <Text h1 style={styles.title}>
          {t('setupItemsTitle')}
        </Text>
      </View>
    )
  }

  renderFooter = () => {
    return (
      <View style={styles.questionContainer}>
        {this.props.itemsAvailable &&
          (this.state.isLoading ? (
            <Indicator loading={this.state.isLoading} />
          ) : (
            <Button
              plain
              title={t('setupItemsShowMore')}
              onPress={this.getItems}
              style={styles.buttonContainer}
            />
          ))}
      </View>
    )
  }

  render() {
    return (
      <Screen
        name={'Setup Items'}
        scrollRef={this.scrollY}
        style={styles.content}
      >
        <GridList
          data={this.props.items}
          extraData={this.props.selectedItems}
          renderItem={({ item }) => this.renderItem(item)}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: this.scrollY } } }],
            { useNativeDriver: true },
          )}
          style={styles.list}
          rowStyle={styles.row}
          ListHeaderComponent={this.renderHeader}
          ListFooterComponent={this.renderFooter}
        />
      </Screen>
    )
  }
}

const mapStateToProps = (state, ownProps) => {
  return {}
}
// Merge state and dispatch props with own props from parent component
const mergeProps = (stateProps, _, ownProps) => {
  return {
    ...ownProps,
    ...stateProps,
  }
}

const ConnectedSetupItems = connect(mapStateToProps, null, mergeProps, {
  forwardRef: true,
})(SetupItems)

const SetupItemsScreen = forwardRef((props, ref) => {
  const headerHeight = useHeaderHeight()
  return (
    <ConnectedSetupItems {...props} headerHeight={headerHeight} ref={ref} />
  )
})

export default SetupItemsScreen

const questionContainerHeight = adapt(64)

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
  },
  titleContainer: {
    alignItems: 'center',
    paddingBottom: sizes.XL,
  },
  title: {
    textAlign: 'center',
  },
  list: {
    paddingHorizontal: screenPaddingHorizontal,
  },
  row: {
    marginBottom: sizes.S,
  },
  questionContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    height: questionContainerHeight,
    marginBottom: 56,
  },
  buttonContainer: {
    alignSelf: 'flex-end',
  },
  selectedItem: {
    backgroundColor: 'transparent',
  },
  image: {
    width: '60%',
    height: '60%',
  },
})
