import React from 'react'
import { Linking, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useSharedValue } from 'react-native-reanimated'
import { Carousel, Pagination } from 'react-native-reanimated-carousel'

import { Image, Screen, Text, Button, Touchable } from '../../components'
import { showInfoModal } from '../../modals'
import {
  COMPANY_ITEM,
  COMPANY_ITEM_REQUEST,
  COMPANY_PAGE,
} from '../../navigation/routes'
import { navigate, Scripts } from '../../scripts'
import { t as Localizer, t } from '../../services/language'
import { modify, fonts, sizes } from '../../style'
import { darkGrey, mintGreen, onSurface, secondary } from '../../style/colors'
import {
  barHeight,
  safeAreaBottom,
  screenPaddingVertical,
} from '../../style/values'
import { adapt } from '../../utils'

import Separator from './components/Separator'

const imageBackground = require('../../resources/images/screens/home/company_item_background_large.png')

const configureImagePan = gesture => {
  gesture.activeOffsetX([-10, 10]).failOffsetY([-10, 10])
}

const CompanyItem = ({ route }) => {
  const { width: windowWidth } = useWindowDimensions()
  const progress = useSharedValue(0)
  const item = route.params?.item || {}
  const origin = route.params?.origin
  const bookingUrl = route.params?.item.bookingUrl || ''

  const { title, description, images, commercialUser, prices, pickupSpots } =
    item

  const {
    title: companyName,
    address: companyAddress,
    zipcode: companyZipcode,
    city: companyCity,
    images: companyImages,
    image: companyImage,
  } = commercialUser || {}

  const profileImage =
    companyImages?.default?.url ||
    companyImage?.url ||
    companyImages?.url ||
    commercialUser?.imageUrl

  const imageSelection = Array.isArray(images) ? images : images?.others || []
  const slides = imageSelection.map(({ url }, index) => ({
    key: String(index),
    url,
  }))

  const goToBooking = () => {
    Scripts.add(navigate(COMPANY_ITEM_REQUEST, { item, origin }))
  }

  const renderLogo = () => {
    return (
      <View style={styles.companyLogoContainer}>
        <Image source={profileImage} style={styles.companyLogo} />
      </View>
    )
  }

  const showExternalBookingInfoModal = () => {
    showInfoModal({
      title: Localizer('companyExternalBookingHeader'),
      text: Localizer('companyExternalBookingText'),
      buttonTitle: Localizer('cancel'),
      acceptTitle: Localizer('companyOrOrganisationLink'),
      onAccept: openExternalBookingPage,
    })
  }

  const openExternalBookingPage = async () => {
    return await Linking.openURL(bookingUrl)
  }

  const goToCompanyPage = () => {
    const params = {
      company: commercialUser,
      navigatedFromItem: item,
      origin: COMPANY_ITEM,
    }
    Scripts.add(navigate(COMPANY_PAGE, params))
  }

  return (
    <Screen
      scrolling
      name={'Company Item'}
      animateHeader={true}
      style={styles.content}
    >
      <View style={styles.swiperContainer}>
        <Image source={imageBackground} style={styles.swiperBackground} />
        {slides.length > 0 && (
          <>
            <Carousel
              data={slides}
              keyExtractor={slide => slide.key}
              loop={true}
              autoplay={false}
              animation={{ type: 'spring', duration: 400, dampingRatio: 1 }}
              progress={progress}
              onConfigurePanGesture={configureImagePan}
              style={[styles.swiper, { width: windowWidth }]}
              renderItem={({ item: slide }) => (
                <Image source={slide.url} style={styles.swiperImage} />
              )}
            />
            <Pagination
              count={slides.length}
              progress={progress}
              containerStyle={styles.swiperPagination}
              dotStyle={dotStyle}
              activeDotStyle={activeDotStyle}
            />
          </>
        )}
      </View>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerItemContainer}>
            <Text style={styles.itemTitle}>{title || t('titleMissing')}</Text>
          </View>
        </View>
        <View style={styles.companyContainer}>
          <Touchable onPress={goToCompanyPage}>
            <Text style={styles.companyName} numberOfLines={1}>
              {companyName || t('nameMissing')}
            </Text>
          </Touchable>
          <Text style={styles.companyAddress} numberOfLines={1}>
            {companyAddress && companyZipcode && companyCity
              ? `${companyAddress} ${companyZipcode} ${companyCity}`
              : t('addressMissing')}
          </Text>
        </View>
        <View style={styles.buttonRow}>
          {bookingUrl === null || bookingUrl.trim() === '' ? (
            <>
              <Button
                color={secondary}
                title={t('companyBookItem')}
                icon={{ name: 'today', size: adapt(24) }}
                onPress={goToBooking}
                style={styles.button}
              />
            </>
          ) : (
            <>
              <Button
                color={mintGreen}
                title={t('companyBookItem')}
                icon={{ name: 'today', size: adapt(24) }}
                onPress={showExternalBookingInfoModal}
                style={styles.button}
              />
            </>
          )}
        </View>
      </View>
      <Separator />
      <View style={styles.segment}>
        <View style={styles.segmentHeader}>
          <Image
            source={require('../../resources/images/icon-description.png')}
            style={styles.segmentIcon}
          />
          <Text style={fonts.subtitle1}>{t('companyDescription')}</Text>
        </View>
        <Text style={[fonts.body2, styles.text]}>
          {description || t('descriptionMissing')}
        </Text>
      </View>
      <Separator />
      <View style={styles.segment}>
        <View style={styles.segmentHeader}>
          <Image
            source={require('../../resources/images/icon-box.png')}
            style={styles.segmentIcon}
          />
          <Text style={fonts.subtitle1}>{t('companyPickUp')}</Text>
        </View>
        {pickupSpots?.length === 0 ? (
          <Text style={fonts.body2}>{t('infoMissing')}</Text>
        ) : (
          pickupSpots.map(({ address }, index) => {
            return (
              <Text style={[styles.pickup, styles.text]} key={String(index)}>
                {address}
              </Text>
            )
          })
        )}
      </View>
      <Separator />
      <View style={styles.segment}>
        <View style={styles.segmentHeader}>
          <Image
            source={require('../../resources/images/icon-card.png')}
            style={styles.segmentIcon}
          />
          <Text style={fonts.subtitle1}>{t('companyPricesAndPayment')}</Text>
        </View>
        {prices?.length === 0 ? (
          <Text style={fonts.body2}>{t('infoMissing')}</Text>
        ) : (
          prices.map(({ price, duration }, index) => {
            const info = `${price} kr / ${duration} ${
              duration > 1 ? t('day') : t('days')
            }`
            return (
              <Text style={[fonts.body2, styles.text]} key={String(index)}>
                {info}
              </Text>
            )
          })
        )}
      </View>
      <Separator />
      <Touchable onPress={goToCompanyPage}>
        <View style={styles.segment}>
          <View style={styles.companyFooter}>
            <Text style={styles.footerHeader}>{t('companyForRentBy')}</Text>
            {renderLogo()}
            <Text style={styles.footerName} numberOfLines={1}>
              {companyName || t('nameMissing')}
            </Text>
            <Text style={styles.footerAddress} numberOfLines={1}>
              {companyAddress && companyZipcode && companyCity
                ? `${companyAddress} ${companyZipcode} ${companyCity}`
                : t('addressMissing')}
            </Text>
          </View>
        </View>
      </Touchable>
    </Screen>
  )
}

export default CompanyItem

const slideshowViewHeight = modify(256)
const paginationHeight = barHeight
const totalHeight = slideshowViewHeight + paginationHeight
const dotSize = modify(12)

const dotStyle = {
  backgroundColor: '#515251',
  width: dotSize,
  height: dotSize,
  borderRadius: dotSize / 2,
}

const activeDotStyle = {
  backgroundColor: '#C3C3C3',
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 0,
    margin: 0,
    paddingBottom: safeAreaBottom + screenPaddingVertical,
  },
  swiperContainer: {
    height: totalHeight,
    width: '100%',
    backgroundColor: darkGrey,
  },
  swiperBackground: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  swiper: {
    height: totalHeight,
  },
  swiperPagination: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: paginationHeight,
    alignItems: 'center',
    justifyContent: 'center',
    gap: modify(10),
  },
  swiperImage: {
    width: '100%',
    height: totalHeight,
    resizeMode: 'cover',
  },
  header: {
    width: '100%',
    paddingHorizontal: sizes.M,
    paddingBottom: sizes.L,
  },
  headerRow: {
    flex: 1,
    flexDirection: 'row',
  },
  headerItemContainer: {
    flex: 1,
    marginTop: sizes.L,
  },
  itemTitle: {
    ...fonts.h2,
    marginBottom: sizes.XS,
  },
  itemPrice: {
    ...fonts.caption,
    color: onSurface,
  },
  companyContainer: {
    flex: 1,
    marginTop: sizes.S,
  },
  companyName: {
    ...fonts.body2,
    fontWeight: 'bold',
    marginBottom: sizes.XS,
    marginRight: sizes.S,
  },
  companyAddress: {
    flex: 0,
    ...fonts.caption,
    marginRight: sizes.M,
  },
  companyLogoContainer: {
    width: adapt(48),
    height: adapt(48),
    borderRadius: adapt(48 / 2),
    overflow: 'hidden',
    backgroundColor: darkGrey,
  },
  companyLogo: {
    width: adapt(48),
    height: adapt(48),
    resizeMode: 'contain',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: adapt(48),
  },
  button: {
    marginLeft: sizes.M,
  },
  segment: {
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  segmentHeader: {
    flexDirection: 'row',
    width: '100%',
    marginBottom: sizes.M,
  },
  segmentIcon: {
    width: adapt(24),
    height: adapt(24),
    resizeMode: 'contain',
    marginRight: sizes.L,
  },
  pickup: {
    ...fonts.body2,
    marginBottom: sizes.S,
  },
  text: {
    color: 'rgba(0,0,0,0.75)',
  },
  companyFooter: {
    alignItems: 'center',
  },
  footerHeader: {
    ...fonts.body2,
    fontWeight: 'bold',
    marginBottom: sizes.M,
  },
  footerName: {
    ...fonts.h2,
    marginTop: sizes.S,
  },
  footerAddress: {
    ...fonts.body2,
    marginTop: sizes.XS,
  },
})
