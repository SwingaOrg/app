import React, { useEffect, useRef, useState } from 'react'
import { ActivityIndicator } from 'react-native'

import { primary } from '../style/colors'

/**
 * Activity indicator set to appear after a given time limit
 * @param {Object} props - Properties
 * @param {boolean} props.loading - Set as loading
 * @param {string} props.color - Indicator color
 * @param {number} props.delay - Seconds before appearing
 */
export const Indicator = ({ loading, color, delay, ...props }) => {
  const [visible, setVisible] = useState(false)
  const timer = useRef(false)

  useEffect(() => {
    if (loading && !visible) {
      const msec = (delay || 2) * 1000
      timer.current = setTimeout(() => {
        setVisible(true)
      }, msec)
    } else if (!loading && timer?.current) {
      clearTimeout(timer.current)
      setVisible(false)
    }
  }, [delay, loading, visible, timer])

  useEffect(() => {
    return () => {
      clearTimeout(timer.current)
    }
  }, [])

  return (
    <ActivityIndicator
      size={'small'}
      color={color || primary}
      animating={visible}
      {...props}
    />
  )
}
