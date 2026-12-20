import React, { memo, useEffect, useReducer, useRef } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'

import { matches } from '../utils'

const PopUpView = ({
  animated,
  blocking,
  children,
  onAppear,
  onDisappear,
  style,
  visible,
  ...props
}) => {
  const [state, dispatchAction] = useReducer(reduceState, initialState)
  const animation = useRef(new Animated.Value(visible ? 1 : 0))

  const dispatch = (type, payload) => dispatchAction({ type, payload })

  const handleLayout = ({ nativeEvent }) => {
    dispatch('DIMENSIONS', nativeEvent.layout)
  }

  useEffect(() => {
    if (visible) {
      dispatch('MOUNT', true)
    }
  }, [visible])

  useEffect(() => {
    if (state.previousVisiblity !== true && state.visible === true) {
      onAppear?.call(this)
      dispatch('VISIBLE')
    } else if (state.previousVisiblity !== false && state.visible === false) {
      onDisappear?.call(this)
      dispatch('UNMOUNT')
    }
  }, [onAppear, onDisappear, state.previousVisiblity, state.visible])

  useEffect(() => {
    if (!state.mounted) {
      return
    }

    if (animated !== false) {
      Animated.timing(animation.current, {
        toValue: visible ? 1 : 0,
        easing: visible ? Easing.elastic(1) : Easing.ease,
        duration: visible ? 500 : 300,
        useNativeDriver: blocking ? false : true,
      }).start(() => {
        if (!visible) {
          dispatch('VISIBLE', false)
        }
      })
    } else {
      animation.current.setValue(visible ? 1 : 0)
      if (!visible) {
        dispatch('VISIBLE', false)
      }
    }
  }, [animated, blocking, state.mounted, visible])

  const finishedLayout = typeof state.dimensions === 'object'

  const containerHeight =
    blocking &&
    animation.current.interpolate({
      inputRange: [0, 1],
      outputRange: [0, state.dimensions?.height],
    })

  const containerOpacity = animation.current.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0, 1, 1],
  })

  const contentOpacity = animation.current.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  })

  const containerStyle = StyleSheet.flatten([
    styles.container,
    style,
    finishedLayout && {
      opacity: containerOpacity,
      transform: [{ scaleX: animation.current }, { scaleY: animation.current }],
    },
    finishedLayout &&
      blocking && {
        height: containerHeight,
      },
  ])

  const contentStyle = StyleSheet.flatten([
    finishedLayout && {
      opacity: contentOpacity,
    },
  ])

  if (!state.mounted) {
    return null
  }

  return !finishedLayout ? (
    <View onLayout={handleLayout} style={containerStyle} {...props}>
      {children}
    </View>
  ) : (
    <Animated.View style={containerStyle} {...props}>
      <Animated.View style={contentStyle}>
        <Content visible={state.visible}>{children}</Content>
      </Animated.View>
    </Animated.View>
  )
}

const Content = memo(
  ({ children }) => children,
  (props, nextProps) => !nextProps.visible,
)

const initialState = {
  dimensions: undefined,
  mounted: false,
  previousVisiblity: undefined,
  visible: undefined,
}

const reduceState = (state, action) => {
  switch (action.type) {
    case 'DIMENSIONS':
      return state.dimensions === undefined && action.payload !== undefined
        ? {
            ...state,
            dimensions: action.payload,
          }
        : state
    case 'MOUNT':
      return {
        ...state,
        mounted: true,
        visible: true,
      }
    case 'UNMOUNT':
      return {
        ...initialState,
      }
    case 'VISIBLE':
      const newState = {
        ...state,
        previousVisiblity: state.visible,
        visible:
          typeof action.payload === 'boolean' ? action.payload : state.visible,
      }
      return !matches(state, newState, ['visible', 'previousVisibility'])
        ? newState
        : state
    default:
      throw new Error('Unsupported type')
  }
}

const styles = StyleSheet.create({
  container: {
    opacity: 0,
  },
})

export default PopUpView
