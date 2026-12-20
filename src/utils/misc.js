import { Animated } from 'react-native'

/**
 * Wrapped timeout function
 * @param {number} ms - Time to wait in milliseconds
 */
export const delay = (ms = 1000) => {
  if (typeof ms !== 'number') {
    return Promise.resolve(false)
  }

  return new Promise(function (resolve) {
    setTimeout(() => {
      resolve(true)
    }, ms)
  })
}

/**
 * Returns an image url from an ImageAsset object
 * @param {Object} image - The object to select from
 * @param {('large'|'medium'|'small')} size - Preferred image size, defaults to small
 */
export const selectImage = (image, size = 'small') => {
  if (image === null || typeof image !== 'object') {
    return undefined
  }

  let uri
  if (image[size]) {
    uri = image[size]
  } else {
    const { small, medium, large } = image

    if (small) {
      uri = small
    } else if (medium) {
      uri = medium
    } else if (large) {
      uri = large
    } else {
      return undefined
    }
  }

  return { uri }
}

/**
 * Creates a url query for use with the Swinga API from given parameters
 * @param {*} url - Base URL
 * @param {*} params - Query parameters
 * @param {*} params.page - Page number
 * @param {*} params.perPage - Per page
 */
export const createQuery = (url, params) => {
  const perPage = params?.perPage
    ? (url.includes('?') ? '&' : '?') + `per_page=${params.perPage}`
    : ''
  const page = params?.page
    ? (`${url}${perPage}`.includes('?') ? '&' : '?') + `page=${params.page}`
    : ''

  return `${url}${perPage}${page}`
}

/**
 * Check if one variable's fields is identical to that of another
 * @param {*} source - Variable to compare
 * @param {*} target - Variable to compare to
 * @param {Array} fields - Fields to compare, leaving this blank will compare all
 */
export const matches = (source, target, fields, deep) => {
  if (typeof source !== typeof target) {
    return false
  }

  if (Array.isArray(source)) {
    if (source.length !== target.length) {
      return false
    } else {
      return source.every((item, index) => {
        if (typeof item === 'object') {
          return matches(item[index], target[index], fields, deep)
        } else {
          return Array.isArray(item) && deep
            ? matches(item, target[index], fields, deep)
            : item === target[index]
        }
      })
    }
  }

  if (typeof source === 'object') {
    const keys = fields || Object.keys(source)

    if (!fields && keys.length !== Object.keys(target).length) {
      return false
    }

    return keys.every(key =>
      deep
        ? matches(source[key], target[key], fields, deep)
        : source[key] === target[key],
    )
  }

  return source === target
}

/**
 * Maps a list's scrolling to a given value with Animated.event
 * @param {Animated.Value} value - Animated value
 * @param {boolean} useNativeDriver - Use native driver
 */
export const mapScrolling = (value, useNativeDriver = true) => {
  return Animated.event(
    [
      {
        nativeEvent: {
          contentOffset: {
            y: value,
          },
        },
      },
    ],
    { useNativeDriver },
  )
}

/**
 * Calculate distance between two geolocations.
 * Reference: https://www.movable-type.co.uk/scripts/latlong.html
 * @param {Object} geolocationA - Geolocation
 * @param {Object} geolocationB - Geolocation
 */
export const calculateDistance = (geolocationA, geolocationB) => {
  if (!geolocationA || !geolocationB) {
    return null
  }

  const { lat: lat1, lng: lon1 } = geolocationA
  const { lat: lat2, lng: lon2 } = geolocationB

  const R = 6371e3 // metres
  const φ1 = (lat1 * Math.PI) / 180 // φ, λ in radians
  const φ2 = (lat2 * Math.PI) / 180
  const Δφ = ((lat2 - lat1) * Math.PI) / 180
  const Δλ = ((lon2 - lon1) * Math.PI) / 180

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  const d = R * c // in metres
  return Math.round(d)
}

/**
 * Generate a random string
 * @param {number} - Length of the string
 */
export const generateString = (length = 10) => {
  const characters = 'abcdefghijklmnopqrstuvwxyz'
  return [...Array(length).keys()]
    .reduce(
      result =>
        `${result}${characters.charAt(Math.floor(Math.random() * characters.length))}`,
      '',
    )
    .toUpperCase()
}

/**
 * Generate a random code
 * @param {number} - Length of the code
 */
export const generateCode = (length = 10) => {
  const characters = '0123456789abcdefghijklmnopqrstuvwxyz'
  return [...Array(length).keys()]
    .reduce(
      result =>
        `${result}${characters.charAt(Math.floor(Math.random() * characters.length))}`,
      '',
    )
    .toUpperCase()
}
