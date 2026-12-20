import React from 'react'
import { StyleSheet, View, ActivityIndicator } from 'react-native'

import { t } from '../services/language'
import { fonts, sizes } from '../style'
import { primary } from '../style/colors'
import { adapt } from '../utils'

import { Icon } from './Icon'
import { Image } from './Image'
import { Text } from './Text'

/**
 * Component for showing no-content placeholder messages
 * @param {Object} props - Component properties
 * @param {string} props.title - Title
 * @param {string} props.description - Description
 * @param {Object} props.icon - Icon properties
 * @param {string} props.icon.name - Icon name
 * @param {string} props.icon.color - Icon color
 * @param {number} props.icon.size - Icon size
 * @param {boolean} props.loading - Display activity indicator instead of placeholder
 * @param {boolean} props.visible - Conditions for showing
 * @param {string} props.error - Displays error message
 */
export const Placeholder = ({
  description,
  error,
  height,
  icon,
  image,
  loading,
  style,
  title,
  visible,
}) => {
  if (!(typeof visible === 'boolean' ? visible : true)) {
    return null
  }

  const hasError = typeof error === 'string'

  const iconDefaults = {
    color: '#888',
    size: adapt(64),
  }

  const imageDefaults = {
    width: adapt(64),
    height: adapt(64),
  }

  const errorIcon = hasError && {
    name: 'warning',
  }

  const heightStyle = typeof height === 'number' && {
    height,
  }

  const imageStyle = StyleSheet.flatten([
    styles.image,
    imageDefaults,
    !!image?.width && { width: image.width },
    !!image?.height && { height: image.height },
    image?.style,
  ])

  return loading ? (
    <View style={[styles.loadingContainer, style, heightStyle]}>
      <ActivityIndicator size={'small'} color={primary} />
    </View>
  ) : (
    <View style={[styles.container, style, heightStyle]}>
      {!!image && <Image {...image} style={imageStyle} />}
      {!!icon && !image && <Icon {...iconDefaults} {...icon} {...errorIcon} />}
      <Text style={styles.title}>{hasError ? t('errorOccurred') : title}</Text>
      {!hasError && typeof description !== 'string' ? (
        description
      ) : (
        <Text style={styles.description}>{hasError ? error : description}</Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: sizes.XXL,
  },
  title: {
    ...fonts.body1,
    marginTop: sizes.M,
    marginBottom: sizes.S,
    textAlign: 'center',
  },
  description: {
    ...fonts.body2,
    textAlign: 'center',
  },
  image: {
    resizeMode: 'contain',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
