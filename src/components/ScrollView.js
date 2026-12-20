import React, { forwardRef, useEffect, useRef, useState } from 'react'
import { ScrollView as RNScrollView } from 'react-native'

const ScrollView = forwardRef(
  (
    {
      extraData,
      onContentSizeChange,
      onEndReached,
      onEndReachedOffset,
      onScroll,
      ...props
    },
    ref,
  ) => {
    const [previousExtra, setPreviousExtra] = useState(extraData)

    const previousOffset = useRef(0)
    const previousHeight = useRef(0)
    const endReachedCoolDown = useRef(0)
    const endReachedTimer = useRef(0)

    useEffect(() => {
      if (extraData !== previousExtra) {
        previousOffset.current = 0
        clearTimeout(endReachedTimer.current)
        endReachedCoolDown.current = false
      }
      setPreviousExtra(extraData)
    }, [extraData, previousExtra])

    useEffect(() => {
      return () => {
        clearTimeout(endReachedTimer.current)
      }
    }, [])

    const handleLayoutChange = (contentWidth, contentHeight) => {
      if (contentHeight < previousHeight.current) {
        previousOffset.current = 0
      }
      previousHeight.current = contentHeight

      if (typeof onContentSizeChange === 'function') {
        onContentSizeChange(contentWidth, contentHeight)
      }
    }

    const handleScroll = event => {
      const {
        nativeEvent: { contentOffset, contentSize, layoutMeasurement },
      } = event
      const offset =
        typeof onEndReachedOffset === 'number' ? onEndReachedOffset : 20

      if (
        layoutMeasurement.height + contentOffset.y >=
        contentSize.height - offset
      ) {
        if (
          contentOffset.y > previousOffset.current &&
          typeof onEndReached === 'function'
        ) {
          if (!endReachedCoolDown.current) {
            clearTimeout(endReachedTimer.current)
            endReachedTimer.current = setTimeout(() => {
              endReachedCoolDown.current = false
            }, 500)
            endReachedCoolDown.current = true
            onEndReached()
          }
          previousOffset.current = contentOffset.y + onEndReachedOffset
        }
      }

      if (typeof onScroll === 'function') {
        onScroll(event)
      }
    }

    return (
      <RNScrollView
        ref={ref}
        onContentSizeChange={handleLayoutChange}
        scrollEventThrottle={400}
        showsVerticalScrollIndicator={false}
        {...props}
        onScroll={handleScroll}
      />
    )
  },
)

export default ScrollView
