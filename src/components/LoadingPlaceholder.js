import React, { forwardRef, useEffect, useReducer, useRef } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'

import { delay, matches } from '../utils'

import { Indicator } from './Indicator'
import ScrollView from './ScrollView'

const LoadingPlaceholder = forwardRef(
  (
    {
      children,
      color,
      contentContainerStyle,
      height,
      loading,
      offset,
      onDataFetched,
      onFetchData,
      refreshControl,
      style,
      visible,
      hideBlockStyle,
      ...props
    },
    ref,
  ) => {
    const [state, dispatch] = useReducer(reduceState, initialState)
    const animation = useRef(new Animated.Value(1))

    useEffect(() => {
      if (!state.visible || !state.fetched || loading) {
        return
      }

      dispatch({ type: 'CLOSE' })

      Animated.timing(animation.current, {
        toValue: 0,
        ...animationProps,
      }).start(() => {
        dispatch({ type: 'HIDE' })
      })
    }, [loading, state.fetched, state.visible])

    useEffect(() => {
      if (!state.visible || state.opening || state.fetching || state.fetched) {
        return
      }

      dispatch({ type: 'OPEN' })
      Animated.timing(animation.current, {
        toValue: 1,
        ...animationProps,
      }).start(async () => {
        if (visible !== false) {
          dispatch({ type: 'FETCHING' })
        }
      })
    }, [visible, state.opening, state.fetched, state.fetching, state.visible])

    useEffect(() => {
      if (!state.fetching || loading || typeof onFetchData !== 'function') {
        return
      }

      const fetchData = async () => {
        const response = await onFetchData?.call(this)
        onDataFetched?.call(this, response)
        await delay(5)
        dispatch({ type: 'FETCHED' })
      }

      fetchData()
    }, [onDataFetched, onFetchData, loading, state.fetching])

    useEffect(() => {
      dispatch({ type: 'SHOW' })
    }, [onFetchData])

    const blockHeight = animation.current.interpolate({
      inputRange: [0, 1],
      outputRange: [0, height],
    })

    const indicatorOpacity = animation.current.interpolate({
      inputRange: [0, 0.25, 1],
      outputRange: [0, 0, 1],
    })

    const contentOpacity = animation.current.interpolate({
      inputRange: [0, 0.75, 1],
      outputRange: [1, 0, 0],
    })

    const containerStyle = StyleSheet.flatten([
      styles.content,
      contentContainerStyle,
    ])

    const blockStyle = StyleSheet.flatten([
      styles.block,
      style,
      {
        height: blockHeight,
      },
    ])

    const indicatorStyle = StyleSheet.flatten([
      styles.indicator,
      style,
      {
        height,
        opacity: indicatorOpacity,
        top: typeof offset === 'number' ? offset : state.offset,
      },
    ])

    const contentStyle = StyleSheet.flatten([
      {
        opacity: contentOpacity,
        flex: 1,
      },
      loading && {
        height: 0,
        overflow: 'hidden',
      },
    ])

    return (
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={containerStyle}
          ref={ref}
          showsVerticalScrollIndicator={!state.loading}
          style={styles.container}
          {...props}
        >
          {(typeof props.ListHeaderComponent === 'function' ||
            !!props.ListHeaderComponent) && (
            <View
              onLayout={({ nativeEvent }) =>
                dispatch({
                  type: 'OFFSET',
                  payload: nativeEvent.layout.height,
                })
              }
            >
              {typeof props.ListHeaderComponent === 'function'
                ? props.ListHeaderComponent.call(this)
                : props.ListHeaderComponent}
            </View>
          )}
          {!hideBlockStyle && <Animated.View style={blockStyle} />}
          <Animated.View style={contentStyle}>{children}</Animated.View>
        </ScrollView>
        {state.visible && (
          <Animated.View
            style={indicatorStyle}
            pointerEvents={state.visible ? 'none' : 'box-only'}
          >
            <Indicator animating={true} color={'gray'} />
          </Animated.View>
        )}
      </View>
    )
  },
)

const initialState = {
  closing: false,
  fetched: false,
  fetching: false,
  offset: 0,
  opening: false,
  visible: false,
}

const reduceState = (state, action) => {
  let newState = {}
  switch (action.type) {
    case 'CLOSE':
      newState = {
        ...state,
        closing: true,
      }
      break
    case 'FETCHED': {
      newState = {
        ...state,
        fetched: true,
        fetching: false,
        loading: false,
      }
      break
    }
    case 'FETCHING': {
      newState = {
        ...state,
        fetching: true,
        opening: false,
      }
      break
    }
    case 'HIDE': {
      newState = {
        ...initialState,
        offset: state.offset,
      }
      break
    }
    case 'OFFSET':
      newState = {
        ...state,
        offset: action.payload,
      }
      break
    case 'OPEN':
      newState = {
        ...state,
        opening: true,
      }
      break
    case 'SHOW':
      newState = {
        ...state,
        visible: true,
      }
      break
    default:
      throw new Error('Unsupported type')
  }

  return matches(state, newState) ? state : newState
}

const animationProps = {
  easing: Easing.ease,
  duration: 500,
  useNativeDriver: false,
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
  block: {
    //
  },
  indicator: {
    position: 'absolute',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
})

export default LoadingPlaceholder
