import { useHeaderHeight } from '@react-navigation/elements'
import React, { Component } from 'react'
import { StyleSheet, View } from 'react-native'
import ImagePicker from 'react-native-image-crop-picker'
import { connect } from 'react-redux'

import { Image, Indicator, Screen, Text, Icon, Button } from '../../components'
import { setUser } from '../../redux'
import { Api } from '../../services/api'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { fonts, sizes } from '../../style'
import { darkGrey, white } from '../../style/colors'
import { screenPaddingVertical } from '../../style/values'
import { adapt } from '../../utils'

const pickerOptions = {
  mediaType: 'photo',
  includeBase64: true,
  cropping: true,
  width: 1024,
  height: 1024,
  compressImageMaxHeight: 1024,
  compressImageMaxWidth: 1024,
  compressImageQuality: 0.8,
}

class ProfileImage extends Component {
  constructor(props) {
    super(props)
    this.state = {
      isLoading: false,
    }
  }

  openPicker = () => {
    return ImagePicker.openPicker(pickerOptions)
  }

  openCamera = () => {
    return ImagePicker.openCamera({
      useFrontCamera: true,
      ...pickerOptions,
    })
  }

  changeAvatar = (mode = 'camera') => {
    const pickerAction = mode === 'camera' ? this.openCamera : this.openPicker

    pickerAction()
      .then(response => {
        if (response.path) {
          this.uploadAvatar(response.data, response.mime)
        }
      })
      .catch(error => {
        console.tron.error('Change Avatar', error)
        if (error?.code === 'E_PICKER_CANCELLED') {
          Notices.show(t('profilePictureCancelled'))
        } else {
          Notices.showUnknownError()
        }
      })
  }

  uploadAvatar = async (data, mime) => {
    if (this.state.isLoading) {
      return
    }

    this.setState({ isLoading: true })
    const response = await Api.post(
      '/me/images',
      { mime, data },
      { timeout: 0 },
    )
    this.setState({ isLoading: false })

    if (response.ok) {
      const userResponse = await Api.get('me')
      if (userResponse.ok) {
        setUser({ images: userResponse.data.images })
      } else if (response.status > 0) {
        Notices.showUnknownError()
      }
    } else if (response.status > 0) {
      Notices.showUnknownError()
    }
  }

  deleteAvatar = async () => {
    if (this.state.isLoading) {
      return
    }

    this.setState({ isLoading: true })
    const response = await Api.delete('/me/images')

    if (response.ok) {
      const userResponse = await Api.get('me')
      if (userResponse.ok) {
        setUser({ images: userResponse.data.images })
      } else if (response.status > 0) {
        Notices.showUnknownError()
      }
    } else if (response.status > 0) {
      Notices.showUnknownError()
    }

    this.setState({ isLoading: false })
  }

  renderLoader = () => {
    return (
      <View style={styles.loadingContainer}>
        <Indicator
          loading={this.state.isLoading}
          size={'small'}
          color={white}
        />
      </View>
    )
  }

  render() {
    return (
      <Screen
        name={'Profile Image'}
        style={[
          styles.content,
          { paddingTop: screenPaddingVertical + this.props.headerHeight },
        ]}
      >
        <Text style={styles.title}>{t('profilePictureSelect')}</Text>
        <View style={styles.imageContainer}>
          {this.props.image && (
            <Image style={styles.image} source={this.props.image?.url} />
          )}
          {!this.props.image && !this.state.isLoading && (
            <Icon name={'photo'} color={white} size={adapt(48)} />
          )}
          {this.state.isLoading && this.renderLoader()}
        </View>
        <View style={styles.buttonContainer}>
          <Button
            plain
            title={t('profileTakePhoto')}
            onPress={() => this.changeAvatar('camera')}
            icon={{ name: 'photo-camera' }}
            disabled={this.state.isLoading}
          />
          <Button
            plain
            title={t('profilePickFromGallery')}
            onPress={() => this.changeAvatar('picker')}
            icon={{ name: 'photo' }}
            disabled={this.state.isLoading}
          />
          <Button
            plain
            title={t('profileDeletePicture')}
            onPress={this.deleteAvatar}
            icon={{ name: 'delete' }}
            disabled={
              this.state.isLoading || !this.props.image || !this.props.image.id
            }
          />
        </View>
      </Screen>
    )
  }
}

const mapStateToProps = state => {
  return {
    image: state.user.images?.default,
  }
}

const ProfileImageScreen = props => {
  const headerHeight = useHeaderHeight()
  return <ProfileImage {...props} headerHeight={headerHeight} />
}

export default connect(mapStateToProps)(ProfileImageScreen)

const IMAGE_SIZE = adapt(256)

const styles = StyleSheet.create({
  container: {
    //
  },
  content: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    ...fonts.h1,
    marginBottom: sizes.L,
  },
  imageContainer: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: darkGrey,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },

  loadingContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.5)',
  },

  buttonContainer: {
    marginTop: adapt(24),
  },
})
