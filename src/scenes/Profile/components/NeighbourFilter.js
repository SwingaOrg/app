import React, { useEffect, useReducer } from 'react'
import { StyleSheet, View } from 'react-native'
import { connect } from 'react-redux'

import {
  CheckBox,
  FadingModal,
  ModalActions,
  PopUpView,
  Text,
} from '../../../components'
import { setFilters } from '../../../redux'
import { t } from '../../../services/language'
import { sizes } from '../../../style'
import { white } from '../../../style/colors'
import {
  cardPaddingHorizontal,
  cardPaddingVertical,
} from '../../../style/values'
import { matches } from '../../../utils'

const NeighbourFilter = ({
  filterKey,
  groups,
  includeNeighbours,
  renderNeighbours,
  selectedGroups,
  onChange,
  onDisappear,
  visible,
  ...props
}) => {
  const [state, dispatchAction] = useReducer(reduceState, initialState)
  const dispatch = (type, payload) => dispatchAction({ type, payload })

  const handleDisappear = () => {
    onDisappear?.call(this, {
      includeNeighbours,
      groups: selectedGroups.filter(id => groups.find(g => g.id === id)),
    })
    dispatch('UNMOUNT')
  }

  const toggleNeighbours = show => {
    setFilters(filterKey, {
      includeNeighbours: !!show,
    })
  }

  const toggleGroup = id => {
    setFilters(filterKey, {
      groups: !selectedGroups.includes(id)
        ? selectedGroups.concat([id])
        : selectedGroups.filter(g => id !== g),
    })
  }

  useEffect(() => {
    if (visible) {
      dispatch('MOUNT')
    } else {
      dispatch('DISMISS')
    }
  }, [visible])

  useEffect(() => {
    if (state.filterVisible) {
      onChange?.call(this, {
        includeNeighbours,
        groups: selectedGroups.filter(id => groups.find(g => g.id === id)),
      })
    }
  }, [groups, onChange, selectedGroups, includeNeighbours, state.filterVisible])

  return (
    <FadingModal
      onDisappear={handleDisappear}
      visible={state.showModal}
      {...props}
    >
      {state.mounted && (
        <PopUpView
          onAppear={() => dispatch('VISIBLE', true)}
          style={styles.container}
          visible={state.showFilter}
        >
          <View style={styles.content}>
            <Text h2 style={styles.title}>
              {t('neighbours.filterTitle')}
            </Text>
            <Text body1 style={styles.description}>
              {t('neighbours.filterDescription')}
            </Text>
            {renderNeighbours ? (
              <CheckBox
                checked={includeNeighbours}
                onPress={() => toggleNeighbours(!includeNeighbours)}
                style={styles.checkbox}
                title={t('neighbours.filterMyNeighbours')}
              />
            ) : null}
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
          </View>
          <ModalActions
            dismissTitle={t('confirm.done')}
            onDismiss={props.onDismiss}
          />
        </PopUpView>
      )}
    </FadingModal>
  )
}

const initialState = {
  filterVisible: false,
  mounted: false,
  showModal: false,
  showFilter: false,
}

const reduceState = (state, action) => {
  switch (action.type) {
    case 'DISMISS':
      return {
        ...state,
        showFilter: false,
        showModal: false,
      }
    case 'MOUNT':
      return {
        ...initialState,
        mounted: true,
        showFilter: true,
        showModal: true,
      }
    case 'UNMOUNT':
      return {
        ...initialState,
      }
    case 'VISIBLE':
      const newState = {
        ...state,
        filterVisible: !!action.payload,
      }
      return !matches(state, newState) ? newState : state
    default:
      throw new Error('Unsupported type')
  }
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: white,
    paddingHorizontal: 0,
    marginHorizontal: sizes.XXL,
    borderRadius: 8,
  },
  content: {
    paddingTop: cardPaddingVertical,
    paddingHorizontal: cardPaddingHorizontal,
    paddingBottom: cardPaddingVertical,
  },
  title: {
    marginBottom: sizes.L,
  },
  description: {
    marginBottom: sizes.M,
  },
})

const mapStateToProps = state => ({
  groups: state.groups?.data || [],
})

export default connect(mapStateToProps)(NeighbourFilter)
