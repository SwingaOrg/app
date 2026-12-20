import React, { PureComponent } from 'react'
import { TouchableOpacity, View, StyleSheet } from 'react-native'

import { Image } from '../../../components/Image'
import { Text } from '../../../components/Text'
import { COMPANY_PAGE, NEARBY_ITEMS } from '../../../navigation/routes'
import { navigate, Scripts } from '../../../scripts'
import { modify, sizes } from '../../../style'
import { pinkBright, transparent } from '../../../style/colors'
import { adapt } from '../../../utils'

const backgroundImage = require('../../../resources/images/screens/home/company_item_background.png')

export class CompanyIcon extends PureComponent {
  goToCompanyPage = () => {
    const company = this.props.company
    Object.assign(company, { image: { url: company.logotype } })

    const params = { company: company, origin: NEARBY_ITEMS }
    Scripts.add(navigate(COMPANY_PAGE, params))
  }

  ensureTitleLength = title => {
    if (title.length > 35) {
      title = title.slice(0, 35) + '...'
    }

    return title
  }

  render() {
    const company = this.props.company ?? {}

    if (company === null) {
      return
    }

    if (!company.title || company.title.trim() === '') {
      return
    }

    const title = this.ensureTitleLength(company.title)

    const categoryBadgeStyle = StyleSheet.flatten([
      styles.categoryBadge,
      !company.category ? { backgroundColor: transparent } : {},
    ])

    return (
      <TouchableOpacity onPress={this.goToCompanyPage} style={styles.container}>
        <View style={styles.content}>
          <View style={styles.imageSectionContainer}>
            {company.logotype ? (
              <Image style={styles.image} source={company.logotype} />
            ) : (
              <Image style={styles.image} source={backgroundImage} />
            )}
          </View>

          <View style={styles.infoSectionContainer}>
            <Text body2 style={styles.title} numberOfLines={3}>
              {title || ''}
            </Text>

            <View style={categoryBadgeStyle}>
              <Text style={styles.categoryText} numberOfLines={1}>
                {company.category || ''}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    )
  }
}

const itemHeight = modify(170)
const itemWidth = itemHeight * (2.75 / 3)

const styles = StyleSheet.create({
  container: {
    width: itemWidth,
    height: itemHeight,
    marginVertical: modify(8),
    marginHorizontal: modify(8),
    borderRadius: 12,
    overflow: 'hidden',
  },
  content: {
    width: itemWidth,
    height: itemHeight,
  },
  imageSectionContainer: {
    height: adapt(itemHeight - 50),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 100,
    marginHorizontal: modify(12),
    paddingHorizontal: modify(4),
  },
  imageContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 100,
  },
  infoSectionContainer: {
    alignItems: 'center',
    marginTop: sizes.S,
  },
  title: {
    paddingVertical: adapt(2),
    textAlign: 'center',
  },
  categoryBadge: {
    backgroundColor: pinkBright,
    borderRadius: 10,
    alignItems: 'center',
    paddingHorizontal: adapt(10),
    marginTop: sizes.XS,
  },
  categoryText: {
    fontSize: adapt(12),
    marginVertical: adapt(2),
  },
})
