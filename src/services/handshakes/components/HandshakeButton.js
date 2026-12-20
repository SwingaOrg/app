import React from 'react'
import { StyleSheet } from 'react-native'
import { connect } from 'react-redux'

import { ActionButton } from '../../../components'
import { Images } from '../../../resources'
import { Scripts, prepareHandshake } from '../../../scripts'
import { secondary, white } from '../../../style/colors'

const HandshakeButton = ({ userId }) => {
  return (
    <ActionButton
      image={Images.handshakeIcon}
      iconStyle={{ tintColor: white }}
      color={secondary}
      containerStyle={styles.button}
      onPress={() => {
        Scripts.add(prepareHandshake({ userId }))
      }}
    />
  )
}

const mapStateToProps = state => {
  return {
    userId: state.user.id,
  }
}

export default connect(mapStateToProps)(HandshakeButton)

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    margin: 8,
  },
})
