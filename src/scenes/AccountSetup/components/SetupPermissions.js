import { useHeaderHeight } from '@react-navigation/elements'
import React, { Component, forwardRef } from 'react'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { connect } from 'react-redux'

import { Input, LoanDistance, Screen, Text } from '../../../components'
import { addGroupToFilters, getGroups } from '../../../redux'
import { Api } from '../../../services/api'
import { t } from '../../../services/language'
import { Notices } from '../../../services/notices'
import { fonts, sizes } from '../../../style'
import {
  screenHeight,
  screenPaddingHorizontal,
  screenPaddingVertical,
} from '../../../style/values'
import { android } from '../../../utils'
import { swiperBarHeight } from '../values/constants'

class SetupPermissions extends Component {
  constructor(props) {
    super(props)
    this.state = {
      preferedDistanceKilometer: this.props.preferedDistanceKilometer ?? 0.75,
      code: this.props.userCode || '',

      errors: {
        code: null,
      },
    }

    this.inputCode = null
  }

  setPreferedDistanceKilometer = km => {
    this.setState({ preferedDistanceKilometer: km })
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

  submit = async () => {
    const { preferedDistanceKilometer } = this.state
    if (!preferedDistanceKilometer) {
      Notices.show(t('setupPermissionsError'))
      throw new Error('No prefered distance selected')
    }

    const code = this.state.code.trim()

    if (
      code.length > 0 &&
      !this.props.groups.find(g => g?.code.toLowerCase() === code.toLowerCase())
    ) {
      const codeResponse = await Api.post('me/groups/', { code })
      if (codeResponse.ok) {
        getGroups()

        setTimeout(() => {
          addGroupToFilters(codeResponse.data?.id)
        }, 100)
      } else if (codeResponse.status > 0 && codeResponse.status < 500) {
        const message = ['not_found', 'Not Found'].includes(
          codeResponse.data?.error?.type,
        )
          ? t('groupsNotFound')
          : t('groupsAlreadyMember')
        this.setError(message, 'code')
        throw new Error('Add group error')
      } else {
        Notices.showUnknownError()
        throw new Error('Add group error')
      }
    }

    const response = await Api.put('me', {
      preferedDistance: 'radius',
      preferedDistanceKilometer,
    })
    if (response.ok) {
      return {
        preferedDistance: response.data.preferedDistance,
        preferedDistanceKilometer: response.data.preferedDistanceKilometer,
      }
    } else {
      if (response.status > 0) {
        // Display errors
        Notices.showConnectionError()
      }
      throw response
    }
  }

  renderBullet = (text, index) => (
    <View style={styles.bulletContainer} key={index}>
      <Text body2 style={styles.bullet}>
        {'•'}
      </Text>
      <Text body2 style={styles.bulletText}>
        {text}
      </Text>
    </View>
  )

  render() {
    return (
      <Screen
        scrolling
        name="Setup Permissions"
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
      >
        <View>
          <Text body1 style={styles.text}>
            {t('registration.permissionsInfo')}
          </Text>
          {t('registration.permissionsBullets')
            ?.split('\n')
            .map(this.renderBullet)}
          <Text h1 style={styles.title}>
            {t('registration.permissionsTitle')}
          </Text>
        </View>
        <LoanDistance
          description={null}
          onValueChange={this.setPreferedDistanceKilometer}
          value={this.state.preferedDistanceKilometer}
        />
        <Text h2 style={styles.groupTitle}>
          {t('registration.permissionsJoinGroup')}
        </Text>
        <Text body2 style={styles.textSmaller}>
          {t('registration.permissionsGroupInfo')}
        </Text>
        <Input
          ref={ref => {
            this.inputCode = ref
          }}
          value={this.state.code}
          placeholder={t('registration.groupCode')}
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
      </Screen>
    )
  }
}

const mapStateToProps = state => {
  return {
    preferedDistanceKilometer: state.user.preferedDistanceKilometer || 0.75,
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

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: screenPaddingHorizontal,
    paddingBottom: screenPaddingVertical,
  },
  footer: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    textAlign: 'left',
    marginBottom: sizes.L,
    marginTop: sizes.L,
  },
  text: {
    color: fonts.textFaded,
    fontStyle: 'italic',
    marginBottom: sizes.M,
  },
  textSmaller: {
    marginBottom: sizes.M,
  },
  checkboxContainer: {
    flex: 1,
  },
  checkbox: {
    marginLeft: sizes.S,
    marginBottom: sizes.M,
  },
  bullets: {
    marginVertical: sizes.S,
  },
  bulletContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bullet: {
    marginRight: sizes.S,
  },
  groupTitle: {
    marginTop: sizes.XL,
    marginBottom: sizes.S,
  },
})

const ConnectedSetupPermissions = connect(mapStateToProps, null, mergeProps, {
  forwardRef: true,
})(SetupPermissions)

const SetupPermissionsScreen = forwardRef((props, ref) => {
  const headerHeight = useHeaderHeight()
  const { top } = useSafeAreaInsets()
  return (
    <ConnectedSetupPermissions
      {...props}
      headerHeight={headerHeight}
      topInset={top}
      ref={ref}
    />
  )
})

export default SetupPermissionsScreen
