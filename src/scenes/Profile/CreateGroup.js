import Clipboard from '@react-native-clipboard/clipboard'
import { useHeaderHeight } from '@react-navigation/elements'
import React, { Component } from 'react'
import { StyleSheet, View, Platform } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Share from 'react-native-share'
import { connect } from 'react-redux'

import { Button, Screen, Text, Input, PopUpView } from '../../components'
import { showInfoModal } from '../../modals'
import { Navigation } from '../../navigation'
import { addGroupToFilters, getGroups } from '../../redux'
import { Api } from '../../services/api'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { Colors, Defaults, fonts, Theme, Size, sizes } from '../../style'
import { screenSafeAreaPadding, portraitHeight } from '../../style/values'
import { adapt, android, generateCode } from '../../utils'

class CreateGroup extends Component {
  constructor(props) {
    super(props)
    this.state = {
      name: '',
      code: '',
      errors: {
        name: null,
        code: null,
      },
      loading: false,
      createdGroup: null,
    }

    this.inputName = null
    this.inputCode = null
  }

  static navigationOptions = {
    headerTransparent: true,
  }

  createGroup = async () => {
    if (this.state.loading) {
      return
    }

    const response = await Api.post('groups', {
      name: this.state.name.trim(),
      code: this.state.code.trim() || generateCode(8),
    })

    if (response.ok) {
      getGroups()
      setTimeout(() => {
        addGroupToFilters(response.data?.id)
      }, 100)

      this.setState(prev => ({
        ...prev,
        createdGroup: response.data,
      }))
    } else if (response.status >= 400 && response.status < 500) {
      const data = response.data
      showInfoModal({
        title: t('groups.createGroupError'),
        text: data.error.message.code[0],
        buttonTitle: t('confirm.ok'),
      })
    } else {
      Notices.showUnknownError()
    }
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

  setError = (value, key) => {
    this.setState(({ errors, ...prevState }) => {
      return {
        ...prevState,
        errors: {
          ...errors,
          [key]: value,
        },
      }
    })
  }

  shareGroup = async () => {
    try {
      const message = t('groups.shareCodeMessage', {
        code: this.state.createdGroup?.code,
      })

      const options = Platform.select({
        default: {
          title: t('groups.shareCodeTitle'),
          message,
        },
      })

      await Share.open(options)
      Navigation.goBack()
    } catch {
      //
    }
  }

  copyCode = () => {
    if (!this.state.createdGroup?.code) {
      return
    }

    try {
      Clipboard.setString(this.state.createdGroup?.code)
      Notices.show(t('groups.copiedCode'))
    } catch {}
  }

  renderSuccessText = () => {
    if (!this.state.createdGroup?.name) {
      return null
    }

    const keyword = this.state.createdGroup?.name
    const text = t('groups.codeDescription', { group: keyword }).split(keyword)
    const index = text.findIndex(s => s === '')
    text.splice(
      index >= 0 ? index : 1,
      0,
      <Text key={'group'} style={{ fontWeight: 'bold' }}>
        {keyword}
      </Text>,
    )

    return <Text style={styles.description}>{text}</Text>
  }

  render() {
    return (
      <Screen
        scrolling
        name={'Create Group'}
        style={[
          styles.content,
          {
            paddingTop:
              Defaults.screenPaddingVertical + this.props.headerHeight,
            minHeight: portraitHeight - (android ? this.props.topInset : 0),
          },
        ]}
      >
        <PopUpView
          animated={true}
          blocking={true}
          visible={!this.state.createdGroup}
          style={styles.form}
        >
          <Text h2 style={styles.title}>
            {t('registration.selectGroupName')}
          </Text>
          <Input
            ref={ref => {
              this.inputName = ref
            }}
            value={this.state.name}
            placeholder={t('registration.groupName')}
            onChangeText={text => this.setValue(text, 'name')}
            onSubmitEditing={() => {
              if (!this.state.code.length) {
                this.inputCode.focus()
              } else {
                this.inputName.blur()
              }
            }}
            autoCapitalize={'none'}
            autoComplete={'off'}
            autoCorrect={false}
            returnKeyType={'next'}
            error={this.state.errors.group}
          />
          <Input
            ref={ref => {
              this.inputCode = ref
            }}
            value={this.state.code}
            placeholder={t('registration.groupCode')}
            onChangeText={text => this.setValue(text, 'code')}
            onSubmitEditing={() => {
              this.inputCode.blur()
            }}
            autoCapitalize={'none'}
            autoComplete={'off'}
            autoCorrect={false}
            returnKeyType={'done'}
            error={this.state.errors.code}
          />
          <View style={styles.buttons}>
            <Button
              plain
              solid
              title={t('actions.cancel')}
              onPress={Navigation.goBack}
            />
            <Button
              raised
              disabled={this.state.name.trim().length < 2}
              title={t('actions.createType', {
                type: t('nouns.group').toLocaleLowerCase(),
              })}
              onPress={this.createGroup}
              style={styles.button}
            />
          </View>
        </PopUpView>

        <PopUpView visible={this.state.createdGroup}>
          <Text h2 style={styles.title}>
            {t('groups.yourCode')}
          </Text>
          <Text plain style={styles.code} onPress={this.copyCode}>
            {this.state.createdGroup?.code}
          </Text>
          {this.renderSuccessText()}
          <View style={styles.buttons}>
            <Button
              plain
              solid
              title={t('groups.shareLater')}
              onPress={Navigation.goBack}
            />
            <Button
              raised
              title={t('actions.share')}
              onPress={this.shareGroup}
              style={styles.button}
            />
          </View>
        </PopUpView>
      </Screen>
    )
  }
}

const mapStateToProps = state => {
  return {
    groups: state.groups.data,
    meta: state.groups.meta,
    isLoading: state.groups.isLoading,
    finishedInitialLoading: state.groups.finishedInitialLoading,
    userId: state.user.id,
    user: state.user,
    links: state.settings.system?.links,
    hasError:
      state.groups.data.length === 0 &&
      state.groups.finishedInitialLoading &&
      state.groups.hasError,
  }
}

const CreateGroupScreen = props => {
  const headerHeight = useHeaderHeight()
  const { top } = useSafeAreaInsets()
  return <CreateGroup {...props} headerHeight={headerHeight} topInset={top} />
}

export default connect(mapStateToProps)(CreateGroupScreen)

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Defaults.screenPaddingHorizontal,
    paddingBottom: screenSafeAreaPadding,
    alignItems: 'flex-start',
  },
  groupContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: adapt(48),
  },
  groupTitle: {
    ...fonts.body1,
    flex: 1,
    fontWeight: 'normal',
  },
  newGroupContainer: {},
  title: {
    marginBottom: sizes.M,
  },
  code: {
    ...fonts.h5,
    letterSpacing: 4,
    textAlign: 'center',
    fontSize: 32,
    marginTop: sizes.M,
    marginBottom: sizes.XL,
  },
  description: {
    marginBottom: sizes.XXL,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    width: '100%',
  },
  button: {
    marginLeft: sizes.S,
  },
  groupsContainer: {
    marginBottom: Size.L,
  },
  groupsHeader: {
    marginBottom: Size.S,
  },
  pastGroupsHeader: {},
  group: {
    color: Theme.onSurface,
    marginBottom: Size.XS,
  },
  groupButton: {
    position: 'relative',
    bottom: 0,
    right: 0,
    margin: 0,
  },
  pastGroup: StyleSheet.flatten([
    fonts.body1,
    {
      color: Colors.textFaded,
    },
  ]),
  helpButton: {
    fontWeight: 'bold',
  },
  placeholder: {},
  placeholderText: {
    textAlign: 'center',
  },
  contact: {
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: sizes.S,
  },
  emptyGroup: {
    color: Colors.textFaded,
    fontStyle: 'italic',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
