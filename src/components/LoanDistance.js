import React from 'react'
import { StyleSheet, View } from 'react-native'

import { t } from '../services/language'
import { sizes } from '../style'

import Slider from './Slider'
import { Text } from './Text'

const LoanDistance = ({
  description,
  initialValue,
  onValueChange,
  style,
  title,
  value,
  ...props
}) => {
  const handleValueChange = newValue => {
    onValueChange?.call(this, getKmFromValue(newValue))
  }

  const descriptionText =
    description !== null && (description || t('profileDistanceTextB'))

  return (
    <View style={[styles.container, style]} {...props}>
      <View style={styles.distanceContainer}>
        <Text h5>{title || t('profileDistanceTextA')}</Text>
        <Text h5 style={styles.distance}>
          {value < 1 ? `${value * 1000} m` : `${value} km`}
        </Text>
      </View>
      {typeof descriptionText === 'string' && (
        <Text body2 style={styles.description}>
          {descriptionText}
        </Text>
      )}
      <Slider
        minimumValue={0}
        maximumValue={29}
        step={0.5}
        onValueChange={handleValueChange}
        value={getValueFromKm(value)}
      />
    </View>
  )
}

const getValueFromKm = km => Number(fromKmMap[km]) || 0

const getKmFromValue = value => fromValueMap[value] || 0

const styles = StyleSheet.create({
  container: {
    //
  },
  distanceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  distance: {
    fontWeight: 'bold',
    textAlign: 'right',
    width: 80,
  },
  description: {
    marginVertical: sizes.M,
  },
})

const fromValueMap = {
  0: 0,
  0.5: 0.05,
  1: 0.1,
  1.5: 0.15,
  2: 0.2,
  2.5: 0.25,
  3: 0.3,
  3.5: 0.35,
  4: 0.4,
  4.5: 0.45,
  5: 0.5,
  5.5: 0.55,
  6: 0.6,
  6.5: 0.65,
  7: 0.7,
  7.5: 0.75,
  8: 0.8,
  8.5: 0.85,
  9: 0.9,
  9.5: 0.95,
  10: 1,
  10.5: 1.5,
  11: 2,
  11.5: 2.5,
  12: 3,
  12.5: 3.5,
  13: 4,
  13.5: 4.5,
  14: 5,
  14.5: 5.5,
  15: 6,
  15.5: 6.5,
  16: 7,
  16.5: 7.5,
  17: 8,
  17.5: 8.5,
  18: 9,
  18.5: 9.5,
  19: 10,
  19.5: 10.5,
  20: 11,
  20.5: 11.5,
  21: 12,
  21.5: 12.5,
  22: 13,
  22.5: 13.5,
  23: 14,
  23.5: 14.5,
  24: 15,
  24.5: 15.5,
  25: 16,
  25.5: 16.5,
  26: 17,
  26.5: 17.5,
  27: 18,
  27.5: 18.5,
  28: 19,
  28.5: 19.5,
  29: 20,
}

const fromKmMap = Object.entries(fromValueMap).reduce(
  (result, [value, km]) => ({
    ...result,
    [`${km}`]: Number(value),
  }),
  {},
)

export default LoanDistance
