import { useHeaderHeight } from '@react-navigation/elements'
import React, { forwardRef, useEffect, useRef } from 'react'
import { Animated, Image, ScrollView, StyleSheet, View } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'

import { background, surface } from '../style/colors'
import { LogUtils, iOS, mapScrolling } from '../utils'

export const Screen = forwardRef(
  (
    {
      name,
      children,
      style,
      containerStyle,
      safeArea,
      safeAreaTop,
      safeAreaBottom,
      scrollRef,
      background: bgImage,
      ...props
    },
    ref,
  ) => {
    const headerHeight = useHeaderHeight()
    const scrollY = useRef(new Animated.Value(0)).current

    useEffect(() => {
      LogUtils.display({
        name: 'SCREEN',
        preview: `Mounted ${name ? ` ${name} ` : ''}Screen`,
      })

      return () => {
        LogUtils.display({
          name: 'SCREEN',
          preview: `Unmounting ${name ? ` ${name} ` : ''}Screen`,
        })
      }
    }, [name])

    const ScrollContainer = iOS ? KeyboardAwareScrollView : ScrollView
    const isScrolling =
      props.hasOwnProperty('scrolling') && props.scrolling !== false
    const animateHeader = props.animateHeader !== false

    const headerOpacity = (scrollRef || scrollY).interpolate({
      inputRange: [0, 44],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    })

    const headerStyle = StyleSheet.flatten([
      styles.header,
      {
        opacity: headerOpacity,
      },
    ])

    const scrollProp = animateHeader
      ? {
          onScroll: mapScrolling(scrollY, false),
        }
      : {}

    return (
      <View style={[styles.container, containerStyle]}>
        {bgImage && <Image style={styles.background} source={bgImage} />}
        {isScrolling ? (
          <ScrollContainer
            bounces={true}
            scrollEventThrottle={16}
            style={styles.scrollingContainer}
            contentContainerStyle={[styles.scrollingContent, style]}
            keyboardShouldPersistTaps={'handled'}
            {...scrollProp}
            {...props}
            ref={ref}
          >
            {children}
          </ScrollContainer>
        ) : (
          <View style={[styles.content, style]} {...props}>
            {children}
          </View>
        )}
        {animateHeader && (
          <Animated.View style={[headerStyle, { height: headerHeight }]} />
        )}
      </View>
    )
  },
)

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingLeft: 0,
    paddingRight: 0,
    paddingTop: 0,
    paddingBottom: 0,
    backgroundColor: background,
  },
  content: {
    flex: 1,
    flexDirection: 'column',
  },
  scrollingContainer: {
    flex: 1,
  },
  scrollingContent: {
    flexGrow: 1,
  },
  background: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    resizeMode: 'cover',
  },
  header: {
    position: 'absolute',
    width: '100%',
    backgroundColor: surface,
    borderBottomWidth: iOS ? 1 : 0,
    borderBottomColor: 'rgba(0,0,0,0.1)',
    elevation: 8,
  },
})

export const ScreenStyle = styles
