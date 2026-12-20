import moment from 'moment/min/moment-with-locales'
import React from 'react'
import { StyleSheet, View } from 'react-native'

import { Language } from '../services/language'
import { fonts } from '../style'
import { adapt } from '../utils'

import { Text } from './Text'

/**
 * Displays a parsed date
 * @param {Object} props - Properties
 * @param {string} [props.align] - Date alignment
 * @param {string} props.date - ISO date string
 * @param {Object} [props.style] - Style
 */
export const Date = ({ align, date, style }) => {
  const containerStyle = StyleSheet.flatten([
    styles.container,
    style,
    align && {
      justifyContent: selectAlignment(align) || 'flex-end',
    },
  ])

  return (
    <View style={containerStyle}>
      <Text numberOfLines={1} style={styles.date}>
        {parseDate(date)}
      </Text>
    </View>
  )
}

const parseDate = date => {
  return Language.getLocale() === 'sv'
    ? moment(date).calendar(null, {
        sameDay: '[Kl] HH:mm',
        nextDay: '[Imorgon Kl] HH:mm',
        nextWeek: '[Nästa vecka Kl] HH:mm',
        lastDay: '[Igår Kl] HH:mm',
        lastWeek: 'Do MMMM, [Kl] HH:mm',
        sameElse: 'Do MMMM, [Kl] HH:mm',
      })
    : moment(date).calendar(null, {
        sameDay: '[At] HH:mm',
        nextDay: '[Tomorrow at] HH:mm',
        nextWeek: '[Next week at] HH:mm',
        lastDay: '[Yesterday at] HH:mm',
        lastWeek: 'Do MMMM, [at] HH:mm',
        sameElse: 'Do MMMM, [at] HH:mm',
      })
}

const selectAlignment = align => {
  switch (align.toLowerCase()) {
    case 'left':
      return 'flex-start'
    case 'center':
      return 'center'
    case 'right':
      return 'flex-end'
    default:
      return null
  }
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginVertical: adapt(8),
  },
  date: {
    ...fonts.caption,
  },
})
