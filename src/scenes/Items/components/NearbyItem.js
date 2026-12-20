import React, { PureComponent } from 'react'
import { StyleSheet, TouchableOpacity, View } from 'react-native'

import { Icon, Image, Text } from '../../../components'
import { Images } from '../../../resources'
import { t } from '../../../services/language'
import { Size, Theme, modify } from '../../../style'
import { white } from '../../../style/colors'

const commercialBackground = require('../../../resources/images/screens/home/company_item_background.png')

export class NearbyItem extends PureComponent {
  render() {
    const ItemImage = (() => {
      if (!this.props.image) {
        return (
          <View style={styles.imageContainer}>
            <Image source={Images.logoSmallShaded} style={styles.backupImage} />
          </View>
        )
      }
      return (
        <View style={styles.imageContainer}>
          <Image
            source={this.props.image}
            style={
              this.props.isCommercial ? styles.commercialImage : styles.image
            }
          />
        </View>
      )
    })()

    const renderPriceBadge = () => {
      const isCommercial = this.props.isCommercial
      const price = this.props.commercialPrice

      return isCommercial && price !== null && price?.trim() !== '' ? (
        <>
          <View style={styles.priceContainer}>
            <Text style={styles.priceText}>{this.props.commercialPrice}</Text>
          </View>
        </>
      ) : (
        <></>
      )
    }

    const containerStyle = [styles.container, this.props.containerStyle]

    return (
      <View style={containerStyle}>
        <TouchableOpacity onPress={this.props.onPress}>
          <View style={styles.content}>
            <View style={styles.imageSectionContainer}>
              <View style={styles.imageContainer}>
                <Image
                  source={
                    this.props.isCommercial
                      ? commercialBackground
                      : Images.screen.home.itemBackground
                  }
                  style={styles.imageBackground}
                  resizeMode="cover"
                />
              </View>
              {ItemImage}

              {renderPriceBadge()}
            </View>

            <View style={styles.infoSectionContainer}>
              <Text body2 style={styles.title} numberOfLines={1}>
                {this.props.title}
              </Text>
              {this.props.isCommercial ? (
                <>
                  <View style={styles.infoRow}>
                    {typeof this.props.commercialLogotype === 'string' && (
                      <Image
                        source={{ uri: this.props.commercialLogotype }}
                        style={styles.logotype}
                      />
                    )}
                    <View style={{ flex: 1 }}>
                      <View style={[styles.infoRow, { minHeight: modify(20) }]}>
                        <Text caption numberOfLines={1} style={styles.infoText}>
                          {this.props.commercialName}
                        </Text>
                      </View>
                      <View style={styles.infoRow}>
                        <Text caption numberOfLines={1} style={styles.infoText}>
                          {this.props.distanceToClosest}
                        </Text>
                      </View>
                    </View>
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.infoRow}>
                    <Icon
                      name="people"
                      size={modify(20)}
                      color="#888"
                      style={styles.infoIcon}
                    />
                    <Text caption numberOfLines={1} style={styles.infoText}>
                      {this.props.userCount > 1
                        ? t('nearby.lenderCount', {
                            count: this.props.userCount,
                          })
                        : t('nearby.singleLender', {
                            count: this.props.userCount,
                          })}
                    </Text>
                  </View>

                  <View style={styles.infoRow}>
                    <Text caption numberOfLines={1} style={styles.infoText}>
                      {t('nearby.closestItemDistance', {
                        distance: this.props.distanceToClosest,
                      })}
                    </Text>
                  </View>
                </>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </View>
    )
  }
}

const itemHeight = modify(170)
const itemWidth = itemHeight * (2.75 / 3)

const styles = StyleSheet.create({
  container: {
    width: itemWidth,
    height: itemHeight,
    margin: modify(4),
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
    paddingTop: Size.S,
    paddingBottom: Size.S,
    backgroundColor: Theme.surface,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: modify(2),
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    flex: 1,
  },
  infoIcon: {
    margin: 0,
    padding: 0,
    marginRight: Size.XS,
  },
  infoDistance: {
    textAlign: 'right',
  },
  logotype: {
    width: modify(32),
    height: modify(32),
    resizeMode: 'contain',
    marginRight: Size.S,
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
