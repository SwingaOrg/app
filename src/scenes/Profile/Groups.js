import { useHeaderHeight } from '@react-navigation/elements'
import React, { Component } from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Share from 'react-native-share'
import { connect } from 'react-redux'

import {
  Button,
  Screen,
  Text,
  Placeholder,
  ActionButton,
  Input,
} from '../../components'
import { CREATE_GROUP } from '../../navigation/routes'
import { addGroupToFilters, getGroups, getNeighbours } from '../../redux'
import { Scripts, navigate } from '../../scripts'
import { Api } from '../../services/api'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { Colors, Defaults, fonts, Theme, Size, sizes } from '../../style'
import { onSurface, primary, transparent } from '../../style/colors'
import { screenSafeAreaPadding, portraitHeight } from '../../style/values'
import { adapt, android } from '../../utils'

const shareAndroid = require('../../resources/images/icon-share-android.png')
const shareiOS = require('../../resources/images/icon-share-ios.png')
const groupsPlaceholder = require('../../resources/images/placeholder-groups.png')

class Groups extends Component {
  constructor(props) {
    super(props)
    this.state = {
      lastGroupCount: 0,
      groups: props.groups,
      code: props.code || '',
      errors: {
        code: null,
      },
    }
    this.inputCode = null
  }

  static navigationOptions = {
    headerTransparent: true,
  }

  static getDerivedStateFromProps(props, state) {
    if (props.groups.length === state.lastGroupCount) {
      return null
    }

    let groups = []

    props.groups.forEach(group => {
      groups.push(group)
    })

    return {
      ...state,
      lastGroupCount: props.groups.length,
      groups,
    }
  }

  componentDidMount() {
    if (!this.props.isLoading) {
      getGroups()
    }
  }

  removeGroup = async ({ id, name }) => {
    if (this.props.isLoading) {
      return
    }
    const response = await Api.delete('me/groups/' + id)

    if (response.ok) {
      getGroups()
      setTimeout(() => {
        getNeighbours()
      }, 200)
      Notices.show(`${t('groupsLeft')} ${name}`)
    } else if (response.status > 0) {
      Notices.showUnknownError()
    }
  }

  addGroup = async () => {
    if (this.props.isLoading) {
      return
    }
    //
    const payload = {
      code: this.state.code,
    }
    const response = await Api.post('me/groups/', payload)

    if (response.ok) {
      getGroups()
      this.setValue('', 'code')
      Notices.show(`${t('groupsJoined')} ${response.data.name}`)
      setTimeout(() => {
        addGroupToFilters(response.data?.id)
      }, 100)
      setTimeout(() => {
        getNeighbours()
      }, 200)
    } else if (response.status > 0 && response.status < 500) {
      const message = ['not_found', 'Not Found'].includes(
        response.data?.error?.type,
      )
        ? t('groupsNotFound')
        : t('groupsAlreadyMember')
      this.setError(message, 'code')
    } else {
      Notices.showUnknownError()
    }
  }

  shareGroup = async ({ code, createdBy }) => {
    if (!code) {
      return
    }

    try {
      const downloadLink = 'Ladda ner appen'
      const message = t('groups.shareCodeMessage', {
        'download-link': downloadLink,
        code,
      })

      await Share.open({
        title: t('groups.shareCodeTitle'),
        message,
      })
    } catch {
      //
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

  renderGroup = (group, index, style = {}) => {
    return (
      <View key={index.toString()} style={styles.groupContainer}>
        <Text numberOfLines={1} style={styles.groupTitle}>
          {group.name}
        </Text>
        <ActionButton
          small
          color={transparent}
          image={android ? shareAndroid : shareiOS}
          onPress={() => this.shareGroup(group)}
          containerStyle={styles.groupButton}
        />
        <ActionButton
          small
          color={transparent}
          icon={{ name: 'delete', color: onSurface }}
          onPress={() => this.removeGroup(group)}
          containerStyle={styles.groupButton}
        />
      </View>
    )
  }

  renderGroups = (groups, style) => {
    if (groups.length) {
      return (
        <View style={styles.groupsContainer}>
          <Text style={styles.title}>{t('groupsMine')}</Text>
          {groups.map((group, index) => this.renderGroup(group, index, style))}
        </View>
      )
    }
  }

  renderLoader = () => {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size={'small'} />
      </View>
    )
  }

  render() {
    const { groups, isLoading, finishedInitialLoading, hasError } = this.props

    const noContent = groups.length > 0
    const showLoader = isLoading && (noContent || !finishedInitialLoading)
    const showContent = !showLoader && !noContent && groups.length > 2
    const placeholder = (
      <>
        <Text body2 style={styles.placeholderText}>
          {t('groupsPlaceholderText')}{' '}
        </Text>
        <Button
          title={t('groupsCreate')}
          onPress={() => {
            Scripts.add(navigate(CREATE_GROUP))
          }}
        />
      </>
    )

    return (
      <Screen
        scrolling
        name={'Groups'}
        style={[
          styles.content,
          {
            paddingTop:
              Defaults.screenPaddingVertical + this.props.headerHeight,
            minHeight: portraitHeight - (android ? this.props.topInset : 0),
          },
        ]}
      >
        {this.renderGroups(groups)}
        <View style={styles.newGroupContainer}>
          <Text style={styles.title}>{t('groupsJoinNew')}</Text>
          <Input
            ref={ref => {
              this.inputCode = ref
            }}
            value={this.state.code}
            placeholder={t('groupsInviteCode')}
            onChangeText={text => this.setValue(text, 'code')}
            onSubmitEditing={() => {
              setTimeout(this.addGroup, 250)
            }}
            autoCapitalize={'none'}
            autoComplete={'off'}
            autoCorrect={false}
            blurOnSubmit={true}
            returnKeyType={'done'}
            error={this.state.errors.code}
            style={styles.input}
          />
          <View style={styles.buttonContainer}>
            <Button
              raised
              title={t('groupsJoin')}
              color={primary}
              onPress={this.addGroup}
              disabled={!this.state.code}
              style={styles.button}
            />
          </View>
        </View>
        {showContent === false && (
          <Placeholder
            title={t('groupsPlaceholderTitle')}
            description={placeholder}
            image={{ source: groupsPlaceholder, width: 200, height: 200 }}
            loading={showLoader}
            error={hasError && t('groupsPlaceholderError')}
            style={styles.placeholder}
          />
        )}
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

const GroupsScreen = props => {
  const headerHeight = useHeaderHeight()
  const { top } = useSafeAreaInsets()
  return <Groups {...props} headerHeight={headerHeight} topInset={top} />
}

export default connect(mapStateToProps)(GroupsScreen)

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Defaults.screenPaddingHorizontal,
    paddingBottom: screenSafeAreaPadding,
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
  newGroupContainer: {
    //
  },
  title: {
    ...fonts.h2,
    marginBottom: sizes.M,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  button: {
    margin: 0,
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
  placeholder: {
    paddingHorizontal: sizes.L,
  },
  placeholderText: {
    textAlign: 'center',
    marginBottom: sizes.XL,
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
