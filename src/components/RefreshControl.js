import { useHeaderHeight } from '@react-navigation/elements'
import React, { useState } from 'react'
import { RefreshControl as RNRefreshControl } from 'react-native'

import { primary } from '../style/colors'

export const RefreshControl = ({ onRefresh, delay, ...props }) => {
  const headerHeight = useHeaderHeight()
  const [lastRefresh, setLastRefresh] = useState(new Date())

  const handleRefresh = async () => {
    const seconds = (new Date().getTime() - lastRefresh.getTime()) / 1000

    if (Math.abs(seconds) < (delay || 5)) {
      return wait(2000)
    }

    await onRefresh()
    setLastRefresh(new Date())
  }

  return (
    <RNRefreshControl
      onRefresh={handleRefresh}
      progressViewOffset={headerHeight}
      tintColor={primary}
      {...props}
    />
  )
}

const wait = ms =>
  new Promise(resolve => {
    setTimeout(() => resolve(), ms || 2000)
  })
