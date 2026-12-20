import { useHeaderHeight } from '@react-navigation/elements'
import React, { useEffect, useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'
import { Calendar, LocaleConfig } from 'react-native-calendars'

import { Screen, Icon, Text, Button } from '../../components'
import { showInfoModal } from '../../modals'
import { Navigation } from '../../navigation'
import { COMPANY_PAGE } from '../../navigation/routes'
import { navigate, Scripts } from '../../scripts'
import { Api } from '../../services/api'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { fonts, sizes } from '../../style'
import { onSurface, surface, primary, white } from '../../style/colors'
import {
  safeAreaBottom,
  screenPaddingHorizontal,
  screenPaddingVertical,
} from '../../style/values'
import { adapt } from '../../utils'

const iconChat = require('../../resources/images/icon-chat.png')

LocaleConfig.locales['sv'] = {
  monthNames: [
    'Januari',
    'Februari',
    'Mars',
    'April',
    'Maj',
    'Juni',
    'Juli',
    'Augusti',
    'September',
    'Oktober',
    'November',
    'December',
  ],
  monthNamesShort: [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Maj',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Okt',
    'Nov',
    'Dec',
  ],
  dayNames: [
    'Måndag',
    'Tisdag',
    'Onsdag',
    'Torsdag',
    'Fredag',
    'Lördag',
    'Söndag',
  ],
  dayNamesShort: ['Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör', 'Sön'],
  today: 'Idag',
}
LocaleConfig.defaultLocale = 'sv'

const CompanyRequest = ({ route }) => {
  const headerHeight = useHeaderHeight()
  const [isLoading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [startDate, setStartDate] = useState()
  const [endDate, setEndDate] = useState()
  const [markedDates, setMarkedDates] = useState({})

  const itemId = route.params?.item?.id
  const companyId = route.params?.item?.commercialUser?.id
  const companyName = route.params?.item?.commercialUser?.title || 'Företaget'
  const origin = route.params?.origin

  useEffect(() => {
    if (!startDate && !endDate) {
      return
    }

    let marked = {
      [startDate.dateString]: {
        startingDay: Boolean(endDate),
        color: primary,
        textColor: white,
      },
    }

    let attempts = 1000

    let nextDate = startDate.dateString
    while (attempts > 0 && endDate && nextDate < endDate.dateString) {
      const newDate = new Date(`${nextDate}T06:00:00.000Z`)
      newDate.setDate(newDate.getDate() + 1)

      nextDate = newDate.toISOString().slice(0, 10)
      marked[nextDate] = {
        color: primary,
        textColor: white,
      }

      attempts -= 1
    }

    if (attempts <= 0) {
      setMarkedDates({})
      setStartDate(undefined)
      setEndDate(undefined)
      return
    }

    if (endDate) {
      marked[endDate.dateString] = {
        endingDay: true,
        color: primary,
        textColor: white,
      }
    }

    setMarkedDates(marked)
  }, [startDate, endDate])

  const sendQuery = async () => {
    if (isLoading) {
      return
    }

    setLoading(true)
    const response = await Api.post('queries', {
      type: 'commercial',
      itemId: itemId,
      message: message || '',
      recipients: [companyId],
      startDate: startDate.dateString,
      endDate: (endDate || startDate).dateString,
    })
    setLoading(false)

    if (response.ok) {
      if (origin === COMPANY_PAGE) {
        const commercialUser = route.params?.item.commercialUser
        const requestSentInformation = {
          requestSent: true,
          requestModal: {
            title: t('companyRequestSent'),
            text: `${companyName} ${t('companyWillBeInTouch')}`,
            buttonTitle: t('okUnderstood'),
            titleStyle: { ...fonts.h4, marginTop: sizes.S },
            tintColor: primary,
            tintAll: true,
          },
        }

        Scripts.add(
          navigate(origin, {
            company: commercialUser,
            additionalInformation: requestSentInformation,
          }),
        )
      } else {
        Scripts.add(
          navigate(origin, {
            requestSent: true,
            requestModal: {
              title: t('companyRequestSent'),
              text: `${companyName} ${t('companyWillBeInTouch')}`,
              buttonTitle: t('okUnderstood'),
              titleStyle: { ...fonts.h4, marginTop: sizes.S },
              tintColor: primary,
              tintAll: true,
            },
          }),
        )
      }
    } else if (
      response?.data?.error?.message === 'Similar active request already exists'
    ) {
      showInfoModal({
        title: t('requestNotSent'),
        text: `${t('requestAlreadySent')} ${companyName} ${t('companyWillBeInTouch')}`,
        buttonTitle: t('close'),
      })
    } else if (response.status > 0) {
      Notices.showUnknownError()
    }
  }

  const selectDate = date => {
    if (endDate || !startDate || date.dateString <= startDate.dateString) {
      setStartDate(date)
      setEndDate(undefined)
    } else if (startDate) {
      try {
        const diff = Math.floor(
          (Date.parse(date.dateString) - Date.parse(startDate.dateString)) /
            86400000,
        )
        if (diff > 365) {
          setStartDate(date)
          return
        }
      } catch {
        return
      }
      setEndDate(date)
    }
  }

  return (
    <Screen
      scrolling
      name={'Company Item Request'}
      animatedHeader={false}
      style={[
        styles.content,
        { paddingTop: screenPaddingVertical + headerHeight },
      ]}
    >
      <View style={styles.headerContainer}>
        <Icon name={'today'} color={onSurface} style={styles.headerIcon} />
        <Text style={styles.header}>{t('companySelectPeriod')}</Text>
      </View>
      <Calendar
        minDate={Date()}
        markingType={'period'}
        markedDates={markedDates}
        onDayPress={selectDate}
        style={styles.calendar}
        theme={{
          arrowColor: onSurface,
          textDayFontSize: adapt(12),
          dayTextColor: onSurface,
        }}
      />
      <View style={styles.headerContainer}>
        <Icon
          source={iconChat}
          color={onSurface}
          size={20}
          style={[styles.headerIcon, styles.messageIcon]}
        />
        <Text style={styles.header}>{t('companyMessageToCompany')}</Text>
      </View>
      <TextInput
        multiline
        value={message}
        onChangeText={setMessage}
        placeholder={t('companyEnterMessage')}
        blurOnSubmit={true}
        autoCapitalize={'sentences'}
        returnKeyType={'done'}
        style={styles.message}
      />
      <View style={styles.buttonContainer}>
        <Button
          primary
          title={t('cancel')}
          style={styles.button}
          onPress={Navigation.goBack}
        />
        <Button
          raised
          title={t('requestSend')}
          style={styles.button}
          disabled={!startDate || !itemId || !companyId}
          onPress={sendQuery}
        />
      </View>
    </Screen>
  )
}

export default CompanyRequest

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: screenPaddingHorizontal,
    paddingBottom: safeAreaBottom + screenPaddingVertical,
  },
  headerContainer: {
    flexDirection: 'row',
    marginBottom: sizes.M,
  },
  headerIcon: {
    marginRight: sizes.M,
  },
  header: {
    ...fonts.h2,
  },
  calendar: {
    marginBottom: sizes.XL,
  },

  messageIcon: {
    marginRight: sizes.M + adapt(4),
  },
  message: {
    height: adapt(128),
    marginBottom: sizes.XS,
    padding: sizes.XS,
    paddingHorizontal: sizes.S,
    textAlignVertical: 'top',
    backgroundColor: surface,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: sizes.M,
  },
  button: {
    marginLeft: sizes.M,
  },
})
