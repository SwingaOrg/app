import React, { Component } from 'react'
import {
  Animated,
  Easing,
  Keyboard,
  Modal as RNModal,
  StyleSheet,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Size } from '../style'
import { surface } from '../style/colors'
import { screenHeight } from '../style/values'
import { LogUtils, iOS, android } from '../utils'

export class Modal extends Component {
  constructor(props) {
    super(props)
    this.state = {
      visible: false,
      active: false,
    }

    this.avoidKeyboard =
      typeof props.avoidKeyboard === 'boolean' ? props.avoidKeyboard : iOS
    this.keyboard = new Animated.Value(0)
    this.visibility = new Animated.Value(0)
  }

  static getDerivedStateFromProps(props, state) {
    if (typeof props.visible === 'boolean') {
      if (props.visible && !state.visible) {
        return {
          ...state,
          visible: true,
        }
      } else if (!props.visible && state.active) {
        return {
          ...state,
          active: false,
        }
      }
    }

    return null
  }

  componentDidMount() {
    LogUtils.display({
      name: 'MODAL',
      preview: `Mounted ${this.props.name ? ` ${this.props.name} ` : ''} Modal`,
    })

    if (this.avoidKeyboard) {
      this.keyboardWillShowListener = Keyboard.addListener(
        'keyboardWillShow',
        this.keyboardWillShow,
      )
      this.keyboardWillHideListener = Keyboard.addListener(
        'keyboardWillHide',
        this.keyboardWillHide,
      )
    }

    if (
      this.props.showOnMounting === true &&
      this.props.visible !== 'boolean'
    ) {
      setTimeout(this.show, 1)
    }
  }

  componentWillUnmount() {
    LogUtils.display({
      name: 'MODAL',
      preview: `Unmounting ${this.props.name ? ` ${this.props.name} ` : ''} Modal`,
    })
    if (this.avoidKeyboard) {
      if (this.keyboardWillShowListener) {
        this.keyboardWillShowListener.remove()
      }
      if (this.keyboardWillHideListener) {
        this.keyboardWillHideListener.remove()
      }
    }
  }

  componentDidUpdate(prevProps, prevState) {
    if (this.state.visible && !prevState.visible) {
      this.animateVisibility(true)
    } else if (!this.state.active && prevState.active) {
      this.animateVisibility(false)
    }
  }

  keyboardWillShow = event => {
    Animated.timing(this.keyboard, {
      duration: event.duration,
      toValue: event.endCoordinates.height,
      useNativeDriver: false,
    }).start()
  }

  keyboardWillHide = event => {
    Animated.timing(this.keyboard, {
      duration: event.duration,
      toValue: 0,
      useNativeDriver: false,
    }).start()
  }

  animateVisibility = show => {
    Animated.timing(this.visibility, {
      duration: 200,
      easing: Easing.ease,
      toValue: show ? 1 : 0,
      useNativeDriver: false,
    }).start(() => {
      if (show) {
        this.modalDidAppear()
        this.setState({ active: true })
      } else if (!show) {
        this.modalDidDisappear()
        this.setState({ visible: false })
      }
    })
  }

  isAnimated = () => this.props.animated !== false

  show = () => {
    this.setState({ visible: true })
  }

  dismiss = () => {
    this.setState({ active: false })
  }

  modalDidAppear = () => {
    if (typeof this.props.onAppearing === 'function') {
      this.props.onAppearing.call(this)
    }
  }

  modalDidDisappear = () => {
    if (typeof this.props.onDisappearing === 'function') {
      this.props.onDisappearing.call(this)
    }
  }

  handleRequestClose = () => {
    if (typeof this.props.onRequestClose === 'boolean') {
      this.props.onRequestClose.call(this)
    } else if (!this.props.hasOwnProperty('onRequestClose')) {
      this.dismiss()
    }
  }

  render() {
    const keyboardHeight = !this.avoidKeyboard ? 0 : this.keyboard

    return (
      <ModalSheet
        visible={this.state.visible}
        visibility={this.visibility}
        keyboardHeight={keyboardHeight}
        style={this.props.style}
        onRequestClose={this.handleRequestClose}
      >
        {this.props.children}
      </ModalSheet>
    )
  }
}

const ModalSheet = ({
  visible,
  visibility,
  keyboardHeight,
  style,
  onRequestClose,
  children,
}) => {
  const { top } = useSafeAreaInsets()
  const modalHeight = screenHeight - (android ? top : 0)
  const position = visibility.interpolate({
    inputRange: [0, 1],
    outputRange: [modalHeight, 0],
  })
  const backgroundStyle = StyleSheet.flatten([
    styles.background,
    {
      opacity: visibility,
    },
  ])
  const containerStyle = StyleSheet.flatten([
    styles.modalContainer,
    {
      top: position,
      paddingBottom: keyboardHeight,
    },
  ])

  return (
    <RNModal
      visible={visible}
      transparent={true}
      animationType="none"
      onRequestClose={onRequestClose}
    >
      <View style={styles.container}>
        <Animated.View style={backgroundStyle} />
        <Animated.View style={containerStyle}>
          <View style={[styles.content, style]}>{children}</View>
        </Animated.View>
      </View>
    </RNModal>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.75)',
  },
  modalContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Size.XXL,
  },
  content: {
    width: '100%',
    elevation: 16,
    marginVertical: Size.XXL,
    backgroundColor: surface,
  },
  blocker: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
})
