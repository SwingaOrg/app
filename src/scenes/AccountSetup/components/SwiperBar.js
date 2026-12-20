import React from 'react'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Button } from '../../../components'
import { t } from '../../../services/language'
import { safeAreaBottom } from '../../../style/values'
import { swiperBarHeight } from '../values/constants'

const SwiperBar = ({
  showNext,
  showPrevious,
  showFinish,
  onPressNext,
  onPressPrevious,
  onPressFinish,
}) => {
  const insets = useSafeAreaInsets()

  const containerStyle = StyleSheet.flatten([
    styles.container,
    {
      bottom: insets.bottom,
    },
  ])

  return (
    <View style={containerStyle}>
      {showPrevious && (
        <Button
          plain
          title={t('back')}
          icon={{ name: 'arrow-back' }}
          onPress={onPressPrevious}
          style={styles.leftButton}
        />
      )}
      {showNext && (
        <Button
          plain
          title={t('next')}
          icon={{ name: 'arrow-forward' }}
          alignIcon={'right'}
          onPress={onPressNext}
          style={styles.rightButton}
        />
      )}
      {showFinish && (
        <Button
          plain
          title={t('finished')}
          icon={{ name: 'check' }}
          alignIcon={'right'}
          onPress={onPressFinish}
          style={styles.rightButton}
        />
      )}
    </View>
  )
}

export default SwiperBar

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    width: '100%',
    height: swiperBarHeight,
    justifyContent: 'space-between',
    position: 'absolute',
    bottom: safeAreaBottom,
    borderColor: 'lightgrey',
    borderTopWidth: 1,
  },
  leftButton: {
    position: 'absolute',
    left: 8,
    alignSelf: 'center',
  },
  rightButton: {
    position: 'absolute',
    right: 8,
    alignSelf: 'center',
  },
})
