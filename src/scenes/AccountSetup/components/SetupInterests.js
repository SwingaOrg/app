import { useHeaderHeight } from '@react-navigation/elements'
import React, { Component, forwardRef } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { connect } from 'react-redux'

import { GridList, Screen, Text } from '../../../components'
import { Api } from '../../../services/api'
import { t } from '../../../services/language'
import { Notices } from '../../../services/notices'
import { sizes } from '../../../style'
import {
  screenPaddingHorizontal,
  screenPaddingVertical,
} from '../../../style/values'

import { Item } from './Item'

class SetupInterests extends Component {
  constructor(props) {
    super(props)
    this.state = {
      selected: props.userInterests.map(i => i.id),
    }

    this.scrollY = new Animated.Value(0)
  }

  toggleSelectedInterest = id => {
    const current = this.state.selected
    const selected = current.includes(id)
      ? current.filter(i => i !== id)
      : current.concat([id])

    this.setState({ selected })
  }

  // Check if selected interests were changed
  selectionsChanged = () => {
    const lastSelections = this.props.userInterests.map(i => i.id)
    if (lastSelections.length !== this.state.selected.length) {
      return true
    }

    for (let i = 0; i < lastSelections.length; i++) {
      if (this.state.selected.indexOf(lastSelections[i]) < 0) {
        return true
      }
    }
    return false
  }

  submit = async () => {
    const interests = this.state.selected
    const response = await Api.post('me/interests', { interests })
    if (response.ok) {
      const didChange = this.selectionsChanged()
      await this.props.onInterestsChange(didChange)
      return {
        interests: response.data.interests,
      }
    } else {
      if (response.status > 0) {
        Notices.showConnectionError()
      }
      throw response
    }
  }

  renderInterest = ({ id, title, imageUrl }) => {
    return (
      <Item
        id={id}
        title={title}
        imageUrl={imageUrl}
        selected={this.state.selected.includes(id)}
        onPress={() => this.toggleSelectedInterest(id)}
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
          {t('setupInterestsTitle')}
        </Text>
      </View>
    )
  }

  render() {
    return (
      <Screen
        name={'Setup Interests'}
        scrollRef={this.scrollY}
        style={styles.content}
      >
        <GridList
          bounces={false}
          data={this.props.interests}
          extraData={this.state.selected}
          renderItem={({ item }) => this.renderInterest(item)}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: this.scrollY } } }],
            { useNativeDriver: true },
          )}
          style={styles.list}
          ListHeaderComponent={this.renderHeader}
        />
      </Screen>
    )
  }
}

const mapStateToProps = state => {
  return {
    interests: state.interests.data
      .filter(function (interest) {
        return !interest.actAsChosen
      })
      .slice(0, 9),
    userInterests: state.user.interests,
  }
}

// Merge state and dispatch props with own props from parent component
const mergeProps = (stateProps, _, ownProps) => {
  return {
    ...ownProps,
    ...stateProps,
  }
}

const ConnectedSetupInterests = connect(mapStateToProps, null, mergeProps, {
  forwardRef: true,
})(SetupInterests)

const SetupInterestsScreen = forwardRef((props, ref) => {
  const headerHeight = useHeaderHeight()
  return (
    <ConnectedSetupInterests {...props} headerHeight={headerHeight} ref={ref} />
  )
})

export default SetupInterestsScreen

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
  questionContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingTop: sizes.M,
    paddingBottom: sizes.M,
  },
})
