import React, { memo, useCallback, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'

import { Text } from '../../../components'
import { Api } from '../../../services/api'
import { t } from '../../../services/language'
import { sizes } from '../../../style'
import { black, primary, secondary } from '../../../style/colors'
import { matches } from '../../../utils'

const Component = ({
  groupIds,
  interestId,
  itemId,
  distance,
  onChange,
  style,
  type,
}) => {
  const [data, setData] = useState()
  const [error, setError] = useState()
  const [isLoading, setLoading] = useState(true)
  const [showLoading, setShowLoading] = useState(true)
  const updateTimer = useRef()
  const loadingTimer = useRef()

  const getStatus = useCallback(async () => {
    setLoading(true)
    const response = await Api.post('queries/reach', {
      ...(typeof distance === 'number' && { distance }),
      groupIds,
      ...(interestId && { interestId }),
      ...(itemId && { itemId }),
      type,
    })

    if (response.ok) {
      setData(response.data)
      setError(false)
      onChange?.call(this, response.data?.reachCount)
    } else {
      setError(true)
      onChange?.call(this, null)
    }

    setLoading(false)
  }, [groupIds, interestId, itemId, onChange, distance, type])

  const renderStatus = ({ status, defaultLabel }) => {
    const statusStyle = {
      fontWeight: 'bold',
      color: status === 'high' ? primary : status === 'low' ? secondary : black,
      textTransform: 'uppercase',
    }

    return <Text style={statusStyle}>{defaultLabel}</Text>
  }

  const renderTitle = () => {
    const segments = t('requests.recipientStatus', {
      count: data.reachCount,
    }).split(`${data.reachCount}`)
    segments.splice(1, 0, data.reachCount)

    const highlightStyle = { fontWeight: 'bold' }

    return segments.map((segment, index) =>
      segment === data.reachCount ? (
        <Text key={index} style={highlightStyle}>
          {segment}
        </Text>
      ) : (
        <Text key={index}>{segment}</Text>
      ),
    )
  }

  useEffect(() => {
    clearTimeout(updateTimer.current)
    updateTimer.current = setTimeout(getStatus, 500)
  }, [getStatus])

  useEffect(() => {
    clearTimeout(loadingTimer.current)
    if (isLoading) {
      loadingTimer.current = setTimeout(() => {
        setShowLoading(true)
      }, 1000)
    } else {
      setShowLoading(false)
    }
  }, [isLoading])

  useEffect(() => {
    const updateTimeout = updateTimer.current
    const loadingTimeout = loadingTimer.current

    return () => {
      clearTimeout(updateTimeout)
      clearTimeout(loadingTimeout)
    }
  }, [])

  return (
    <View style={[styles.container, style]}>
      {error ? (
        <Text style={styles.error}>{t('requests.recipientStatusError')}</Text>
      ) : (
        data &&
        (data.reachCount > 0 ? (
          <Text style={styles.title}>
            {renderTitle()} {renderStatus(data.reachStatus)}
          </Text>
        ) : (
          <Text style={styles.title}>{t('requests.noRecipients')}</Text>
        ))
      )}
      <ActivityIndicator animating={showLoading} size={'small'} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    marginRight: sizes.S,
  },
  error: {
    color: secondary,
    marginRight: sizes.S,
  },
})

const RecipientStatus = memo(
  Component,
  (prevProps, nextProps) =>
    prevProps.distance === nextProps.distance &&
    prevProps.interestId === nextProps.interestId &&
    prevProps.itemId === nextProps.itemId &&
    matches(prevProps.groupIds, nextProps.groupIds),
)

export default RecipientStatus
