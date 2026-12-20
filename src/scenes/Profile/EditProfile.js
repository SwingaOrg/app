import { useHeaderHeight } from '@react-navigation/elements'
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { BackHandler, StyleSheet, View } from 'react-native'
import { connect } from 'react-redux'

import {
  Screen,
  Icon,
  Image,
  Input,
  Row,
  CheckBox,
  Button,
  LoanDistance,
  HeaderBackButton,
  PopUpView,
  Text,
} from '../../components'
import { showInfoModal } from '../../modals'
import { Navigation } from '../../navigation'
import { PROFILE_IMAGE } from '../../navigation/routes'
import { setUser, setSession } from '../../redux'
import { Scripts, navigate } from '../../scripts'
import { Api } from '../../services/api'
import { t } from '../../services/language'
import { Notices } from '../../services/notices'
import { sizes } from '../../style'
import { white, darkGrey, primary, secondary } from '../../style/colors'
import {
  screenPaddingHorizontal,
  screenPaddingVertical,
  screenSafeAreaPadding,
} from '../../style/values'
import { adapt, matches } from '../../utils'

import EditorSegment from './components/EditorSegment'

const EditProfile = ({
  interests,
  inOpenArea,
  navigation,
  profileImage,
  userInterests,
  ...props
}) => {
  const headerHeight = useHeaderHeight()
  const [address, setAddress] = useState(props.address || '')
  const [zipcode, setZipcode] = useState(props.zipcode || '')
  const [city, setCity] = useState(props.city || '')
  const [preferedDistanceKilometer, setPreferedDistanceKilometer] = useState(
    props.preferedDistanceKilometer,
  )
  const [areaWasOpen] = useState(!!inOpenArea)

  const [selectedInterests, setSelectedInterests] = useState([...userInterests])
  const [isLoading, setLoading] = useState(false)

  const [hasChanged, setChanged] = useState(false)
  const [errors, setErrors] = useState({})

  const inputAddress = useRef()
  const inputZipcode = useRef()
  const inputCity = useRef()

  const screenRef = useRef()

  const goToProfileImage = useCallback(() => {
    Scripts.add(navigate(PROFILE_IMAGE))
  }, [])

  const checkIfSaved = useCallback(async () => {
    if (hasChanged) {
      showInfoModal({
        title: t('profileDontForgetTitle'),
        text: t('profileDontForgetText'),
        buttonTitle: t('cancel'),
        acceptTitle: t('goBack'),
        onAccept: navigation.goBack,
      })

      return false
    }

    navigation.goBack()
  }, [hasChanged, navigation])

  const saveChanges = useCallback(async () => {
    if (isLoading) {
      return
    }

    try {
      const addressChanged =
        address !== props.address ||
        city !== props.city ||
        zipcode !== props.zipcode
      const distanceChanged =
        preferedDistanceKilometer !== props.preferedDistanceKilometer

      if (addressChanged || distanceChanged) {
        const validation = validate({ address, city, zipcode })

        if (validation) {
          setErrors(previous => ({ ...previous, ...validation }))
          Notices.show(t('profileBadAddress'))
          return
        }

        const payload = {
          address,
          city,
          zipcode,
          preferedDistance: 'radius',
          preferedDistanceKilometer,
        }

        setLoading(true)
        const userResponse = await Api.put('me', payload)
        if (userResponse.ok) {
          setUser(userResponse.data)
          if (addressChanged) {
            setSession({ itemsConditionsChangedAt: new Date() })
          }

          if (!userResponse.data?.inOpenArea && areaWasOpen) {
            setLoading(false)
            setChanged(false)
            screenRef.current?.scrollTo({ x: 0, y: 0 })
            Notices.show(t('profileSaved'))
            return
          }
        } else {
          throw userResponse
        }
      }

      if (!matches(selectedInterests.sort(), userInterests.sort())) {
        setLoading(true)
        const interestResponse = await Api.post('me/interests', {
          interests: selectedInterests,
        })

        if (interestResponse.ok) {
          setUser({ interests: interestResponse.data.interests })
        } else {
          throw interestResponse
        }
      }

      setLoading(false)
      setChanged(false)
      Navigation.goBack()
      Notices.show(t('profileSaved'))
    } catch (error) {
      setLoading(false)
      if (error.message === 'AREA_CLOSED') {
        Api.put('me', { registrationStep: 0 })
        setSession({ areaClosed: true })
      } else if (error?.status > 0) {
        Notices.showUnknownError()
      }
    }
  }, [
    address,
    areaWasOpen,
    city,
    isLoading,
    preferedDistanceKilometer,
    props,
    selectedInterests,
    userInterests,
    zipcode,
  ])

  const toggleInterest = useCallback(id => {
    setSelectedInterests(previous => {
      return previous.includes(id)
        ? previous.filter(i => i !== id)
        : previous.concat([id])
    })
  }, [])

  const renderInterest = useCallback(
    ({ id, title }) => {
      return (
        <CheckBox
          key={id.toString()}
          title={title}
          checked={selectedInterests.includes(id)}
          onPress={() => toggleInterest(id)}
          style={styles.interest}
        />
      )
    },
    [selectedInterests, toggleInterest],
  )

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <HeaderBackButton onPress={checkIfSaved} />,
    })
  }, [checkIfSaved, navigation])

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        checkIfSaved()
        return true
      },
    )

    return () => backHandler.remove()
  }, [checkIfSaved])

  useEffect(() => {
    setChanged(
      address !== props.address ||
        city !== props.city ||
        zipcode !== props.zipcode ||
        preferedDistanceKilometer !== props.preferedDistanceKilometer ||
        !matches(selectedInterests.sort(), userInterests.sort()),
    )
  }, [
    address,
    city,
    zipcode,
    preferedDistanceKilometer,
    selectedInterests,
    userInterests,
    props,
  ])

  useEffect(() => {
    setErrors(previous => ({ ...previous, address: false }))
  }, [address])

  useEffect(() => {
    setErrors(previous => ({ ...previous, city: false }))
  }, [city])

  useEffect(() => {
    setErrors(previous => ({ ...previous, zipcode: false }))
  }, [zipcode])

  return (
    <Screen
      scrolling
      name={'Edit Profile'}
      ref={screenRef}
      style={[
        styles.content,
        { paddingTop: screenPaddingVertical + headerHeight },
      ]}
    >
      <EditorSegment title={t('profilePicture')}>
        <View style={styles.imageContainer}>
          <Image source={props.image?.url} style={styles.image} />
          <Icon
            name={'edit'}
            size={adapt(64)}
            color={white}
            style={styles.icon}
            onPress={goToProfileImage}
          />
        </View>
      </EditorSegment>

      <EditorSegment title={t('profileAddress')}>
        <Input
          ref={inputAddress}
          value={address}
          placeholder={t('address')}
          onChangeText={setAddress}
          autoCapitalize={'sentences'}
          autoCompleteType={'off'}
          returnKeyType={'done'}
          blurOnSubmit={true}
          error={errors.address}
        />
        <Row spacing={sizes.M}>
          <Input
            ref={inputZipcode}
            value={zipcode}
            placeholder={t('zipcode')}
            onChangeText={setZipcode}
            autoCompleteType={'off'}
            returnKeyType={'done'}
            blurOnSubmit={true}
            error={errors.zipcode}
            style={styles.zipcode}
          />
          <Input
            ref={inputCity}
            value={city}
            placeholder={t('city')}
            onChangeText={setCity}
            autoCompleteType={'off'}
            autoCapitalize={'sentences'}
            returnKeyType={'done'}
            blurOnSubmit={true}
            error={errors.city}
            style={styles.city}
          />
        </Row>
        <PopUpView style={styles.openAreaContainer} visible={!inOpenArea}>
          <Text body2 style={styles.openArea}>
            {t('account.areaClosed')}
          </Text>
        </PopUpView>
      </EditorSegment>

      <EditorSegment title={t('profileDistance')}>
        <LoanDistance
          value={preferedDistanceKilometer}
          onValueChange={setPreferedDistanceKilometer}
        />
      </EditorSegment>

      <EditorSegment title={t('profileInterests')}>
        {interests
          .filter(interest => !interest.actAsChosen)
          .map(renderInterest)}
      </EditorSegment>

      <Button
        raised
        title={t('profileSave')}
        color={primary}
        onPress={saveChanges}
        disabled={!hasChanged}
        style={styles.button}
      />
    </Screen>
  )
}

const validate = ({ address, zipcode, city }) => {
  const errors = {
    address: (!address || address.length < 2) && t('required'),
    zipcode:
      `${Number(zipcode.replace(/\s/g, ''))}`.length !== 5 && t('invalid'),
    city: (!city || city.length < 2) && t('required'),
  }

  return (errors.address || errors.zipcode || errors.city) && errors
}

const mapStateToProps = state => {
  return {
    address: state.user.address,
    city: state.user.city,
    firstname: state.user.firstname,
    image: state.user.images?.default,
    interests: state.interests.data.slice(0, 9),
    inOpenArea: state.user.inOpenArea,
    lastname: state.user.lastname,
    preferedDistanceKilometer: state.user.preferedDistanceKilometer || 0.75,
    userInterests: state.user.interests.map(({ id }) => id),
    zipcode: state.user.zipcode,
  }
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: screenSafeAreaPadding,
    paddingHorizontal: screenPaddingHorizontal,
  },
  imageContainer: {
    width: adapt(128),
    height: adapt(128),
    borderRadius: adapt(64),
    overflow: 'hidden',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: darkGrey,
  },
  image: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  zipcode: {
    flex: 3,
  },
  city: {
    flex: 5,
  },
  openAreaContainer: {
    paddingBottom: sizes.S,
  },
  openArea: {
    color: secondary,
  },
  interest: {
    marginLeft: 0,
  },
  modal: {
    flex: 1,
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
  button: {
    marginTop: sizes.M,
    alignSelf: 'flex-end',
  },
})

export default connect(mapStateToProps)(EditProfile)
