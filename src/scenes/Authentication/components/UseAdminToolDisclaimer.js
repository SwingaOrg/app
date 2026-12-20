import React from 'react'
import {
  Linking,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from 'react-native'

import { Text } from '../../../components'
import { t as Localizer } from '../../../services/language'
import { brightGrey } from '../../../style/colors'

const UseAdminToolDisclaimer = ({ style }) => {
  const openAdminLink = () => {
    const adminLink = 'https://admin.swinga.coop'
    Linking.openURL(adminLink)
  }

  return (
    <TouchableWithoutFeedback onPress={openAdminLink}>
      <View style={[styles.container, style]}>
        <Text style={styles.text}>{Localizer('companyOrOrganisation')}</Text>
        <Text style={styles.text}>
          {Localizer('companyOrOrganisationUseWebTool')}
        </Text>
        <Text style={styles.text}>
          {Localizer('companyOrOrganisationLink')}
        </Text>
      </View>
    </TouchableWithoutFeedback>
  )
}

export default UseAdminToolDisclaimer

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  text: {
    color: brightGrey,
  },
  link: {
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
})
