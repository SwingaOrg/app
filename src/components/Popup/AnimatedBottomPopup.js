import React, { useEffect, useRef, useState } from 'react'
import {
  Animated,
  StyleSheet,
  View,
  TouchableWithoutFeedback,
  Text,
  TouchableOpacity,
} from 'react-native'

import { screenHeight } from '../../style/values'
import { adapt, android } from '../../utils'

const height = screenHeight * 0.6
const duration = 250

const AnimatedBottomPopup = ({ isVisible, closePopup, header, content }) => {
  const [isRendered, setIsRendered] = useState(false)
  const translateY = useRef(new Animated.Value(height)).current

  useEffect(() => {
    if (isVisible) {
      setIsRendered(true)
      Animated.timing(translateY, {
        toValue: 0,
        duration: duration,
        useNativeDriver: true,
      }).start()
    } else {
      setIsRendered(true)
      Animated.timing(translateY, {
        toValue: height,
        duration: duration,
        useNativeDriver: true,
      }).start(() => setIsRendered(false))
    }
  }, [isVisible])

  if (!isRendered) return null

  return (
    <TouchableWithoutFeedback onPress={closePopup}>
      <View style={styles.overlay}>
        <TouchableWithoutFeedback>
          <Animated.View
            style={[styles.popup, { transform: [{ translateY: translateY }] }]}
          >
            <View style={styles.header}>
              <Text style={styles.headerText}>{header}</Text>
              <TouchableOpacity style={styles.closeButton} onPress={closePopup}>
                <Text style={{ textAlign: 'center' }}>X</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.content}>{content}</View>
          </Animated.View>
        </TouchableWithoutFeedback>
      </View>
    </TouchableWithoutFeedback>
  )
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  popup: {
    width: '100%',
    height: height,
    position: 'absolute',
    bottom: 0,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: adapt(android ? 20 : 22),
    borderBottomStartRadius: 0,
    borderBottomEndRadius: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    fontSize: 17,
  },
  content: {
    marginTop: 10,
  },
  closeButton: {
    marginEnd: 10,
  },
})

export default AnimatedBottomPopup
