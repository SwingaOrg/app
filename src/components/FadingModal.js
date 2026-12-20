import React, { useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  Modal as RNModal,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from 'react-native'

const FadingModal = ({
  children,
  dismissOnPress,
  onDisappear,
  visible: visibleProp,
  ...props
}) => {
  const [mounted, setMounted] = useState(!!visibleProp)
  const [visible, setVisible] = useState(!!visibleProp)

  const animation = useRef(new Animated.Value(visibleProp ? 1 : 0))
  const previouslyVisible = useRef(!!visibleProp)

  useEffect(() => {
    if (!!visible === !!visibleProp) {
      return
    }

    if (visibleProp) {
      setVisible(true)
    }

    Animated.timing(animation.current, {
      easing: Easing.ease,
      duration: 200,
      toValue: visibleProp ? 1 : 0,
      useNativeDriver: true,
    }).start(() => {
      if (!visibleProp) {
        setVisible(false)
      }
    })
  }, [visible, visibleProp])

  useEffect(() => {
    if (previouslyVisible.current !== visible) {
      if (visible) {
        setMounted(true)
      } else {
        onDisappear?.call(this)
        setTimeout(() => {
          setMounted(false)
        }, 500)
      }
    }
    previouslyVisible.current = !!visible
  }, [visible, onDisappear])

  const backgroundStyle = StyleSheet.flatten([
    styles.background,
    {
      opacity: animation.current,
    },
  ])

  return (
    <RNModal
      animationType={'none'}
      transparent={true}
      visible={mounted}
      {...props}
    >
      {visible && (
        <View style={styles.container}>
          <TouchableWithoutFeedback
            disabled={!!dismissOnPress !== false}
            onPress={props.onDismiss}
          >
            <Animated.View style={backgroundStyle} />
          </TouchableWithoutFeedback>
          {children}
        </View>
      )}
    </RNModal>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  background: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
})

export default FadingModal
