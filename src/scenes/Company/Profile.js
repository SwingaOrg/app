import { useHeaderHeight } from '@react-navigation/elements'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'

import {
  Avatar,
  DataList,
  LoadingPlaceholder,
  Screen,
  ScrollView,
  Image,
} from '../../components'
import { showInfoModal } from '../../modals'
import { COMPANY_ITEM, COMPANY_PAGE } from '../../navigation/routes'
import { getMessages } from '../../redux'
import { Images } from '../../resources'
import { navigate, Scripts } from '../../scripts'
import { Api } from '../../services/api'
import { t as Localizer } from '../../services/language'
import { Notices } from '../../services/notices'
import { sizes, fonts, modify, Theme, Size } from '../../style'
import { darkGrey, textFaded, white } from '../../style/colors'
import {
  portraitHeight,
  screenHeight,
  screenPaddingHorizontal,
  screenPaddingVertical,
} from '../../style/values'
import { adapt, getWindowDimensions, iOS } from '../../utils'

const logoSize = adapt(80)
const contentOffset = iOS ? adapt(25) : adapt(50)

const curveImage = Images.screen.companyProfile.curve
const bannerBackgroundImage = Images.screen.companyProfile.bannerBackground

const itemBackgroundImage = require('../../resources/images/screens/home/company_item_background.png')
const swingaLogoSmall = Images.logoSmallShaded

const Profile = ({ route, navigation }) => {
  const [isLoading, setIsLoading] = useState(false)
  const [items, setItems] = useState([])
  const [headerHeight, setHeaderHeight] = useState(0)
  const navigationHeaderHeight = useHeaderHeight()
  const bannerOffset = iOS ? navigationHeaderHeight : 0
  const bannerHeight = adapt(208 + bannerOffset)

  const loaderRef = useRef()
  const listRef = useRef()

  const company = route.params?.company

  useEffect(() => {
    const additionalInformation = route.params?.additionalInformation
    if (additionalInformation !== undefined) {
      if (!additionalInformation.requestSent) {
        return
      }

      setTimeout(() => {
        showInfoModal(additionalInformation.requestModal)
        getMessages()
      }, 500)
    }
  }, [route])

  const { id, title, address, zipcode, city, description, image } =
    company || {}

  const getItems = useCallback(async () => {
    const url = `/users/${id}/items`

    const response = await Api.get(url)
    const data = response.data

    return data.items
  }, [id])

  const fetchData = useCallback(async () => {
    if (isLoading || (items && items.length > 0)) {
      return
    }

    setIsLoading(true)

    const companyItems = await getItems()
    setItems(companyItems)

    setIsLoading(false)
  }, [getItems, isLoading, items])

  const renderItemPlaceholder = useMemo(() => {
    return <View />
  }, [])

  const renderHeader = () => {
    const logoStyling = StyleSheet.flatten([
      styles.logo,
      {
        top: bannerHeight - logoSize / 2 - contentOffset,
      },
    ])

    return (
      <View
        style={styles.header}
        onLayout={({ nativeEvent }) =>
          setHeaderHeight(
            nativeEvent.layout.height - (iOS ? portraitHeight / 2 : 0),
          )
        }
      >
        <View
          style={[
            styles.bannerContainer,
            {
              height: iOS ? bannerHeight + contentOffset : bannerHeight,
            },
          ]}
        >
          <ImageBackground style={styles.banner} source={bannerBackgroundImage}>
            <Image style={styles.bannerCurve} source={curveImage} />
          </ImageBackground>
        </View>

        {image && image.url !== null && (
          <Avatar
            size={logoSize}
            style={logoStyling}
            imageSource={image.url}
            initials={''}
          />
        )}

        <View style={styles.infoContainer}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>
              {title ?? Localizer('nameMissing')}
            </Text>
          </View>

          <Text style={styles.address}>
            {address && zipcode && city
              ? `${address} ${zipcode} ${city}`
              : Localizer('addressMissing')}
          </Text>
          {description && <Text style={styles.description}>{description}</Text>}
        </View>
      </View>
    )
  }

  const renderItem = (item, onPress) => {
    const defaultImageUrl = item.images.default?.url

    return (
      <View key={item.id} style={itemStyles.container}>
        <TouchableOpacity onPress={onPress}>
          <View style={itemStyles.content}>
            {typeof defaultImageUrl === 'string' &&
            defaultImageUrl.length > 0 ? (
              <View style={itemStyles.imageSectionContainer}>
                <Image
                  source={defaultImageUrl}
                  style={itemStyles.commercialImage}
                />
              </View>
            ) : (
              <View style={itemStyles.imageSectionContainer}>
                <View style={itemStyles.imageContainer}>
                  <Image
                    source={itemBackgroundImage}
                    style={itemStyles.imageBackground}
                  />
                </View>
                <Image
                  source={swingaLogoSmall}
                  style={itemStyles.backupImage}
                />
              </View>
            )}

            <View style={itemStyles.infoSectionContainer}>
              <Text body2 style={itemStyles.title} numberOfLines={2}>
                {item.title}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    )
  }

  const onItemClicked = async item => {
    const response = await Api.get(`items/${item.id}`)
    if (response.ok) {
      navigation.popToTop()

      const params = { company: company, navigatedFromItem: response.data }
      navigation.push(COMPANY_PAGE, params)

      Scripts.add(
        navigate(COMPANY_ITEM, { item: response.data, origin: COMPANY_PAGE }),
      )
    } else {
      Notices.showUnknownError()
    }
  }

  const loaderHeight = screenHeight - headerHeight

  return (
    <Screen name={'CompanyProfile'}>
      <LoadingPlaceholder
        contentInset={{ top: -bannerOffset }}
        height={loaderHeight}
        loading={isLoading}
        ListHeaderComponent={renderHeader}
        offset={headerHeight}
        onFetchData={fetchData}
        onEndReachedOffset={portraitHeight / 2}
        ref={loaderRef}
        scrollEventThrottle={16}
        showVerticalScrollerIndicator={false}
        style={{ paddingTop: navigationHeaderHeight }}
        visible={true}
        hideBlockStyle={true}
      >
        <DataList
          bounces={false}
          component={ScrollView}
          contentContainerStyle={styles.content}
          data={items}
          dataPath={'items'}
          ListEmptyComponent={renderItemPlaceholder}
          ref={listRef}
          renderItem={({ item }) => renderItem(item, () => onItemClicked(item))}
          scrollEnabled={true}
          scrollEventThrottle={16}
          hideShowMore={true}
        />
      </LoadingPlaceholder>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: {},
  header: {
    alignItems: 'center',
    marginBottom: sizes.M,
  },
  content: {
    paddingTop: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
    flexGrow: 1,
  },
  logo: {
    zIndex: 1,
    position: 'absolute',
  },
  bannerContainer: {
    width: getWindowDimensions().width,
  },
  banner: {
    flex: 1,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  bannerCurve: {
    width: getWindowDimensions().width,
    height: 100,
    resizeMode: 'stretch',
    position: 'absolute',
    bottom: 0,
  },
  itemContainer: {
    padding: 5,
    width: '50%',
    alignItems: 'center',
  },
  item: {
    width: '100%',
    aspectRatio: 1,
    marginHorizontal: 50,
    backgroundColor: darkGrey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    paddingTop: logoSize / 2 + screenPaddingVertical - adapt(contentOffset / 2),
    paddingHorizontal: screenPaddingHorizontal,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    ...fonts.h2,
    alignItems: 'center',
    textAlign: 'center',
  },
  address: {
    ...fonts.body2,
    color: textFaded,
    marginTop: sizes.M,
    marginBottom: sizes.L - sizes.XS,
  },
  description: {
    ...fonts.body2,
    color: textFaded,
    marginTop: 3,
    paddingTop: sizes.S,
    paddingBottom: sizes.L,
    textAlign: 'center',
  },

  itemImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
})

const itemHeight = modify(170)
const itemWidth = itemHeight * (2.75 / 3)

const itemStyles = StyleSheet.create({
  container: {
    width: itemWidth,
    height: itemHeight,
    margin: modify(4),
    marginBottom: modify(12),
    marginTop: 0,
    backgroundColor: Theme.surface,
    borderRadius: 12,
    overflow: 'hidden',
  },
  content: {
    width: itemWidth,
    height: itemHeight,
    backgroundColor: Theme.surface,
  },
  imageSectionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '90%',
    height: '90%',
    resizeMode: 'contain',
  },
  backupImage: {
    width: '75%',
    height: '75%',
    resizeMode: 'contain',
  },
  commercialImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageBackground: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  infoSectionContainer: {
    paddingHorizontal: Size.S,
    backgroundColor: Theme.surface,
    minHeight: modify(50),
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontWeight: 'bold',
    marginBottom: modify(2),
    textAlign: 'center',
  },
  priceContainer: {
    top: 10,
    right: 0,
    padding: 5,
    position: 'absolute',
    backgroundColor: '#262626',
  },
  priceText: {
    color: white,
    fontSize: 12,
  },
})

export default Profile
