import React, { useState } from 'react'
import {
  Modal,
  TouchableOpacity,
  Image,
  View,
  ActivityIndicator,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Icon } from '../../../components'
import { black, onSurface, surface } from '../../../style/colors'

const FullscreenImageModal = ({ url, children, style }) => {
  const [showModal, setShowModal] = useState(false)
  const [showLoading, setShowLoading] = useState(true)
  const insets = useSafeAreaInsets()

  return (
    <>
      <TouchableOpacity style={style} onPress={() => setShowModal(true)}>
        {children}
      </TouchableOpacity>
      <Modal
        animationType="slide"
        transparent={false}
        visible={showModal}
        onRequestClose={() => setShowModal(false)}
      >
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: black,
          }}
        >
          {showLoading && <ActivityIndicator size="small" color={surface} />}
          <Image
            onLoad={() => setShowLoading(false)}
            source={{ uri: url }}
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              resizeMode: 'contain',
            }}
          />
          <TouchableOpacity
            onPress={() => setShowModal(false)}
            style={{
              position: 'absolute',
              top: insets.top + 16,
              right: 16,
              width: 48,
              height: 48,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 24,
              backgroundColor: onSurface,
            }}
          >
            <Icon name={'close'} size={32} color={surface} />
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  )
}

export default FullscreenImageModal
