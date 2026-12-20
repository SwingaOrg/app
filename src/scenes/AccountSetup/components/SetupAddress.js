import { useHeaderHeight } from '@react-navigation/elements'
import React, { Component, forwardRef } from 'react'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { connect } from 'react-redux'

import {
  Row,
  Screen,
  Text,
  Input,
  PopUpView,
  Button,
} from '../../../components'
import { showInfoModal } from '../../../modals'
import { addGroupToFilters, getGroups } from '../../../redux'
import { Images } from '../../../resources'
import { Api } from '../../../services/api'
import { t } from '../../../services/language'
import { Notices } from '../../../services/notices'
import { sizes } from '../../../style'
import { textFaded } from '../../../style/colors'
import {
  screenHeight,
  screenPaddingHorizontal,
  screenPaddingVertical,
} from '../../../style/values'
import { android, generateCode } from '../../../utils'
import { swiperBarHeight } from '../values/constants'

class SetupAddress extends Component {
  constructor(props) {
    super(props)
    this.state = {
      openAreas: [],
      areaClosed: false,
      creatingGroup: false,
      createdGroup: false,

      address: props.userAddress || '',
      zipcode: props.userZipcode || '',
      city: props.userCity || '',
      code: props.userCode || '',
      newGroup: props.newGroup || '',
      newCode: props.newCode || '',

      errors: {
        address: null,
        zipcode: null,
        city: null,
        code: null,
        newGroup: null,
        newCode: null,
      },
    }

    this.inputAddress = null
    this.inputZipcode = null
    this.inputCity = null
    this.code = null
    this.newGroup = null
    this.newCode = null
  }

  setValue = (value, key) => {
    this.setState(({ errors, ...prevState }) => {
      return {
        ...prevState,
        [key]: value,
        errors: {
          ...errors,
          [key]: null,
        },
      }
    })
  }

  setError = (error, key) => {
    this.setState(({ errors, ...prevState }) => {
      return {
        ...prevState,
        errors: {
          ...errors,
          [key]: error,
        },
      }
    })
  }

  validate = () => {
    const { address, zipcode, city } = this.state

    const errors = {
      address: (!address || address.length < 2) && t('required'),
      zipcode:
        `${Number(zipcode.replace(/\s/g, ''))}`.length !== 5 && t('invalid'),
      city: (!city || city.length < 2) && t('required'),
    }

    this.setState({ errors })

    return !errors.address && !errors.zipcode && !errors.city && !errors.code
  }

  submit = async () => {
    if (this.state.creatingGroup) {
      return await this.createGroup()
    } else if (this.state.areaClosed) {
      return await this.submitCode()
    }

    if (!this.validate()) {
      throw new Error('Invalid')
    }

    const { address, city, zipcode } = this.state

    const payload = {
      address,
      city,
      zipcode: zipcode.replace(/\s/g, ''),
    }

    const response = await Api.put('me', payload)
    if (response.ok) {
      if (!response.data.inOpenArea) {
        this.setState({ areaClosed: true })
        throw new Error('Area not open')
      }

      return {
        address: response.data.address,
        zipcode: response.data.zipcode,
        city: response.data.city,
        lat: response.data.lat,
        lng: response.data.lng,
        inOpenArea: response.data.inOpenArea,
      }
    } else {
      if (response.status === 500) {
        Notices.showUnknownError()
      } else if (response.status > 0) {
        let firstErrorKey = Object.keys(response.data.errors)[0]
        this.setError(response.data.errors[firstErrorKey][0], firstErrorKey)
      }
      throw response
    }
  }

  submitCode = async () => {
    const { code } = this.state

    if (code.trim().length < 1) {
      this.setError(t('required'), 'code')
      throw new Error('Invalid')
    }

    if (
      this.props.groups.find(g => g?.code.toLowerCase() === code.toLowerCase())
    ) {
      return {
        address: this.props.userAddress,
        zipcode: this.props.userZipcode,
        city: this.props.userZipcode,
        inOpenArea: false,
        code,
      }
    }

    const payload = {
      code: this.state.code,
    }
    const response = await Api.post('me/groups/', payload)

    if (response.ok) {
      getGroups()

      setTimeout(() => {
        addGroupToFilters(response.data?.id)
      }, 100)

      return {
        address: this.props.userAddress,
        zipcode: this.props.userZipcode,
        city: this.props.userZipcode,
        code: response.data.code,
        preferedDistance: 'radius',
        preferedDistanceKilometer: 0.75,
      }
    } else if (response.status > 0 && response.status < 500) {
      const message =
        response.status === 404 ||
        ['not_found', 'Not Found'].includes(response.data?.error?.type)
          ? t('groupsNotFound')
          : t('groupsAlreadyMember')
      this.setError(message, 'code')
      throw new Error('Add group error')
    } else {
      Notices.showUnknownError()
      throw new Error('Add group error')
    }
  }

  createGroup = async () => {
    const errors = {
      newGroup: this.state.newGroup.trim().length < 2 && t('required'),
      newCode:
        this.state.newCode.trim().length > 0 &&
        this.state.newCode.trim().length < 2 &&
        t('invalid'),
    }

    if (errors.newGroup || errors.newCode) {
      this.setState({ errors })
      throw new Error('Create group error')
    }

    const response = await Api.post('groups', {
      name: this.state.newGroup.trim(),
      code: this.state.newCode.trim() || generateCode(8),
    })

    if (response.ok) {
      getGroups()

      setTimeout(() => {
        addGroupToFilters(response.data?.id)
      }, 100)

      return {
        inOpenArea: false,
        preferredDistance: 'radius',
        preferredDistanceKilometer: 0.75,
      }
    } else if (response.status >= 400 && response.status < 500) {
      Notices.show(t('groups.createGroupError'))

      const data = response.data
      showInfoModal({
        title: t('groups.createGroupError'),
        text: data.error.message.code[0],
        buttonTitle: t('confirm.ok'),
      })

      throw new Error('Create group error')
    } else {
      Notices.showUnknownError()
      throw new Error('Create group error')
    }
  }

  cancelCreateGroup = () => {
    this.setState({ creatingGroup: false })
    setTimeout(() => {
      this.setState(prev => ({ ...prev, newGroup: '', newCode: '' }))
    }, 500)
  }

  renderCreateGroupText = () => {
    if (this.props.userCode) {
      return null
    }

    return <Text body1>{t('registration.createOwnGroup')}</Text>
  }

  render() {
    return (
      <Screen
        scrolling
        name="Setup Address"
        bounces={false}
        style={[
          styles.content,
          {
            minHeight:
              screenHeight -
              swiperBarHeight -
              (android ? this.props.topInset : 0),
            paddingTop: screenPaddingVertical + this.props.headerHeight,
          },
        ]}
        background={Images.screen.register.background}
        showsVerticalScrollIndicator={false}
      >
        <PopUpView
          animated={true}
          blocking={true}
          visible={!this.state.creatingGroup && !this.state.areaClosed}
          style={styles.form}
        >
          <Text body1 style={styles.text}>
            {t('setupAddressTextA')}
          </Text>
          <Text h1 style={styles.title}>
            {t('setupAddressTitle')}
          </Text>
          <View style={styles.formContainer}>
            <Input
              ref={ref => {
                this.inputAddress = ref
              }}
              value={this.state.address}
              placeholder={t('address')}
              onChangeText={text => this.setValue(text, 'address')}
              onSubmitEditing={() => this.inputZipcode.focus()}
              autoCapitalize={'sentences'}
              autoCompleteType={'off'}
              returnKeyType={'next'}
              error={this.state.errors.address}
            />
            <Row spacing={16}>
              <Input
                ref={ref => {
                  this.inputZipcode = ref
                }}
                value={this.state.zipcode}
                placeholder={t('zipcode')}
                onChangeText={text => this.setValue(text, 'zipcode')}
                onSubmitEditing={() => this.inputCity.focus()}
                autoCompleteType={'off'}
                returnKeyType={'next'}
                error={this.state.errors.zipcode}
                style={styles.zipcode}
              />
              <Input
                ref={ref => {
                  this.inputCity = ref
                }}
                value={this.state.city}
                placeholder={t('city')}
                onChangeText={text => this.setValue(text, 'city')}
                autoCompleteType={'off'}
                autoCapitalize={'sentences'}
                returnKeyType={'next'}
                error={this.state.errors.city}
                style={styles.city}
              />
            </Row>
          </View>
        </PopUpView>

        <PopUpView
          animated={true}
          blocking={true}
          visible={!this.state.creatingGroup && this.state.areaClosed}
          style={styles.form}
        >
          <Text h1 style={styles.title}>
            {t('registration.areaClosedTitle')}
          </Text>
          <Text body1 style={styles.closedText}>
            {t('registration.areaClosedDescription')}
          </Text>

          <View
            style={{
              paddingTop: sizes.L,
            }}
          />

          <Text h1 style={styles.title}>
            {t('registration.areaClosedHowever')}
          </Text>
          <Text body1 style={styles.closedText}>
            {t('registration.areaClosedGroupOption')}
          </Text>
          <View style={styles.formContainer}>
            <Text body1 style={styles.groupText}>
              {t('registration.areaClosedGroupCode')}
            </Text>
            <Input
              ref={ref => {
                this.inputCode = ref
              }}
              value={this.state.code}
              placeholder={t('code')}
              onChangeText={text => this.setValue(text, 'code')}
              onSubmitEditing={() => this.inputCode.focus()}
              editable={!this.props.userCode}
              autoCapitalize={'none'}
              autoComplete={'off'}
              autoCorrect={false}
              returnKeyType={'next'}
              error={this.state.errors.code}
              style={styles.input}
            />
          </View>

          <Text body1 style={styles.groupText}>
            {this.renderCreateGroupText()}
          </Text>
          <Button
            title={t('registration.createGroup')}
            style={[
              styles.button,
              {
                paddingTop: 5,
              },
            ]}
            onPress={() => {
              this.setState({ creatingGroup: true })
            }}
          />
        </PopUpView>

        <PopUpView visible={this.state.creatingGroup}>
          <Text h2 style={styles.title}>
            {t('registration.selectGroupName')}
          </Text>
          <Input
            ref={ref => {
              this.inputNewGroup = ref
            }}
            value={this.state.newGroup}
            placeholder={t('registration.groupName')}
            onChangeText={text => this.setValue(text, 'newGroup')}
            onSubmitEditing={() => {
              if (!this.state.newCode.length) {
                this.newCode.focus()
              } else {
                this.newGroup.blur()
              }
            }}
            autoCapitalize={'none'}
            autoComplete={'off'}
            autoCorrect={false}
            returnKeyType={'next'}
            error={this.state.errors.newGroup}
          />
          <Input
            ref={ref => {
              this.inputNewCode = ref
            }}
            value={this.state.newCode}
            placeholder={t('registration.groupCode')}
            onChangeText={text => this.setValue(text, 'newCode')}
            onSubmitEditing={() => {
              this.newCode.blur()
            }}
            autoCapitalize={'none'}
            autoComplete={'off'}
            autoCorrect={false}
            returnKeyType={'done'}
            error={this.state.errors.newCode}
          />
          <View style={styles.button}>
            <Button
              plain
              title={t('actions.cancel')}
              onPress={this.cancelCreateGroup}
            />
            <Button
              secondary
              title={t('actions.createType', {
                type: t('nouns.group').toLocaleLowerCase(),
              })}
              onPress={this.props.onCreateGroup}
            />
          </View>
        </PopUpView>
      </Screen>
    )
  }
}

const mapStateToProps = state => {
  return {
    userAddress: state.user.address,
    userZipcode: state.user.zipcode,
    userCity: state.user.city,
    userIsAdmin: state.user.role?.code === 'admin',
    groups: state.groups?.data || [],
    userCode: state.groups?.data?.[0]?.code || null,
  }
}

// Merge state and dispatch props with own props from parent component
const mergeProps = (stateProps, _, ownProps) => {
  return {
    ...ownProps,
    ...stateProps,
  }
}

const ConnectedSetupAddress = connect(mapStateToProps, null, mergeProps, {
  forwardRef: true,
})(SetupAddress)

const SetupAddressScreen = forwardRef((props, ref) => {
  const headerHeight = useHeaderHeight()
  const { top } = useSafeAreaInsets()
  return (
    <ConnectedSetupAddress
      {...props}
      headerHeight={headerHeight}
      topInset={top}
      ref={ref}
    />
  )
})

export default SetupAddressScreen

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: screenPaddingHorizontal,
    paddingBottom: screenPaddingVertical + 50,
  },
  title: {
    alignSelf: 'flex-start',
    marginBottom: sizes.M,
  },
  text: {
    color: textFaded,
    fontStyle: 'italic',
    marginBottom: sizes.XL,
  },
  textSmaller: {
    color: textFaded,
    fontStyle: 'italic',
    marginBottom: sizes.M,
  },
  closedText: {
    marginBottom: sizes.L,
  },
  groupText: {
    marginBottom: sizes.M,
  },
  form: {},
  zipcode: {
    flex: 4,
  },
  city: {
    flex: 5,
  },

  button: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },

  modalContainer: {
    //
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
})
