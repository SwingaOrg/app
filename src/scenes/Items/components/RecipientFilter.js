import React, { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import { connect } from 'react-redux'

import { CheckBox, Slider, Text } from '../../../components'
import { setFilters } from '../../../redux'
import { t } from '../../../services/language'
import { sizes } from '../../../style'
import { textFaded } from '../../../style/colors'

const RecipientFilter = ({
  distance,
  filterKey,
  groups,
  includeNeighbours,
  renderNeighbours,
  onChange,
  selectedGroups,
  visible,
}) => {
  const sliderMin = 0
  const sliderMax = 58
  const minMetres = 20

  const setDistance = value => {
    let valueInKilometres = minMetres * 0.001
    if (value >= 1 && value <= 20) {
      valueInKilometres = value * 0.05
    } else if (value >= 21 && value <= 58) {
      valueInKilometres = 1 + (value - 20) * 0.5
    }

    setFilters(filterKey, {
      distance: valueInKilometres,
    })
  }

  const getSliderValue = valueInKilometres => {
    let sliderValue
    if (valueInKilometres <= 0.02) {
      sliderValue = 0
    } else if (valueInKilometres <= 1) {
      sliderValue = valueInKilometres / 0.05
    } else if (valueInKilometres >= 1 && valueInKilometres <= 20) {
      sliderValue = 20 + (valueInKilometres - 1) / 0.5
    }

    return sliderValue
  }

  const getDistanceText = distanceInKilometres => {
    if (distanceInKilometres < 1) {
      return `${(distanceInKilometres * 1000).toFixed(0)} m`
    } else if (distanceInKilometres <= 20) {
      return `${distanceInKilometres} km`
    }
  }

  const toggleGroup = id => {
    setFilters(filterKey, {
      groups: !selectedGroups.includes(id)
        ? selectedGroups.concat([id])
        : selectedGroups.filter(g => id !== g),
    })
  }

  const toggleNeighbours = () => {
    setFilters(filterKey, {
      includeNeighbours: !includeNeighbours,
    })
  }

  useEffect(() => {
    if (visible) {
      onChange?.call(this, {
        distance,
        groups: selectedGroups.filter(id => groups.find(g => g.id === id)),
        includeNeighbours,
      })
    }
  }, [distance, groups, includeNeighbours, onChange, selectedGroups, visible])

  const distanceStyle = StyleSheet.flatten([
    styles.distance,
    !includeNeighbours && {
      color: textFaded,
    },
  ])

  return (
    <View style={styles.container}>
      {groups.map(group => {
        const isSelected = selectedGroups.includes(group.id)
        return (
          <CheckBox
            checked={isSelected}
            key={group.id}
            onPress={() => toggleGroup(group.id)}
            style={styles.checkbox}
            title={t('requests.myGroup', { group: group.name })}
          />
        )
      })}
      <View style={renderNeighbours ? styles.container : styles.hidden}>
        <CheckBox
          checked={includeNeighbours}
          onPress={toggleNeighbours}
          style={styles.checkbox}
          title={`${t('requests.myNeighboursInRange')}:`}
        />
        <Text h5 style={distanceStyle}>
          {getDistanceText(distance)}
        </Text>
        <Slider
          disabled={!includeNeighbours}
          minimumValue={sliderMin}
          maximumValue={sliderMax}
          step={1}
          onValueChange={setDistance}
          value={getSliderValue(distance)}
        />
      </View>
    </View>
  )
}

const mapStateToProps = state => ({
  groups: state.groups?.data || [],
})

const styles = StyleSheet.create({
  container: {
    //
  },
  checkbox: {
    marginLeft: sizes.XS,
  },
  distance: {
    fontWeight: 'bold',
    textAlign: 'right',
    width: '100%',
  },
  hidden: {
    display: 'none',
  },
})

export default connect(mapStateToProps)(RecipientFilter)
