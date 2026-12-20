import AsyncStorage from '@react-native-async-storage/async-storage'
import React, { useEffect, useState } from 'react'
import { StyleSheet } from 'react-native'

import { Button, Screen, Text } from '../../components'
import { setSettings } from '../../redux'
import { fonts, sizes } from '../../style'
import { secondary } from '../../style/colors'

const DebugOptions = () => {
  const [initial, setInitial] = useState()
  const [selected, setSelected] = useState()

  useEffect(() => {
    const getStored = async () => {
      const stored = await AsyncStorage.getItem('SELECTED_APP_ENVIRONMENT')
      setSelected(stored)
      setInitial(stored)
    }

    getStored()
  }, [])

  const save = async () => {
    await AsyncStorage.setItem('SELECTED_APP_ENVIRONMENT', selected)
    setSettings({ configured: false })
  }

  return (
    <Screen name={'Debug Options'} style={styles.container}>
      <Text style={styles.title}>{'Välj API'}</Text>
      <Button
        title={'Ändra'}
        onPress={save}
        color={secondary}
        disabled={initial === selected}
        style={[styles.button, styles.save]}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...fonts.h3,
    marginBottom: sizes.XL,
  },
  button: {
    marginBottom: sizes.L,
    width: 160,
  },
  save: {
    marginTop: sizes.L,
  },
})

export default DebugOptions
