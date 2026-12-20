import { useHeaderHeight } from '@react-navigation/elements'
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useReducer,
  useRef,
} from 'react'
import { FlatList, StyleSheet, View, Text } from 'react-native'

import { Api } from '../services/api'
import {
  screenPaddingVertical,
  screenPaddingHorizontal,
  portraitHeight,
} from '../style/values'
import { createQuery, adapt } from '../utils'

import { Indicator } from './Indicator'
import { ModalActions } from './ModalActions'
import ScrollView from './ScrollView'

export const DataList = forwardRef(
  (
    {
      data,
      loading,
      meta,
      component,
      contentContainerStyle,
      dataPath,
      dataMapper: mapData,
      keyExtractor,
      onEndReached,
      onEndReachedThreshold,
      style,
      url,
      hideShowMore,
      ...props
    },
    ref,
  ) => {
    const headerHeight = useHeaderHeight()
    const listContentStyle = [
      styles.content,
      { paddingTop: screenPaddingVertical + headerHeight },
      contentContainerStyle,
    ]
    const [state, dispatchAction] = useReducer(
      (_state, _action) => reduceState(_state, _action, mapData),
      {
        ...initialState,
        ...reduceData(data, meta, mapData),
      },
    )
    const dispatch = (type, payload) => dispatchAction({ type, payload })

    const listRef = useRef()

    const patchItem = useCallback(
      (id, item, key = 'id') => dispatch('PATCH', { id, item, key }),
      [],
    )

    const getData = useCallback(async () => {
      if (loading || state.loading) {
        console.tron.log(`Data from '${url}' is already loading`)
        return
      } else if (state.allDataLoaded) {
        console.tron.log(`Already fetched all data from '${url}'`)
        return
      }

      const queryUrl = createQuery(url, {
        perPage: state.meta?.perPage || 25,
        page: (state.meta?.currentPage || 1) + 1,
      })

      dispatch('LOAD')
      const response = await Api.get(queryUrl)
      if (response.ok) {
        const newData =
          typeof dataPath === 'string'
            ? response.data?.[dataPath] || response.data
            : response.data
        dispatch('ADD', newData)
      } else {
        dispatch('ERROR', response.data)
      }
    }, [dataPath, loading, state, url])

    const resetData = useCallback(() => {
      console.tron.log(`List data reset from '${url}'`, { data, meta })
      dispatch('SET', { data, meta })
    }, [data, meta, url])

    const handleEndReached = useCallback(() => {
      getData()
    }, [getData])

    const renderFooter = useCallback(() => {
      const fillerElement = (
        <View
          style={{
            flexDirection: 'row',
            width: '100%',
            height: adapt(56),
            alignItems: 'center',
            justifyContent: 'flex-end',
            padding: adapt(8),
          }}
        >
          <Text></Text>
        </View>
      )

      return (
        <View style={styles.footer}>
          {!state.allDataLoaded &&
            (loading || state.loading ? (
              <Indicator loading={true} delay={0} />
            ) : !hideShowMore ? (
              <ModalActions
                dismissTitle={'Visa fler'}
                onDismiss={handleEndReached}
              />
            ) : (
              fillerElement
            ))}
        </View>
      )
    }, [
      state.allDataLoaded,
      state.loading,
      loading,
      hideShowMore,
      handleEndReached,
    ])

    useEffect(() => {
      resetData()
    }, [resetData])

    useImperativeHandle(
      ref,
      () => ({
        flashScrollIndicators: params => {
          listRef.current?.flashScrollIndicators(params)
        },
        scrollTo: params => {
          listRef.current?.scrollTo(params)
        },
        scrollToEnd: params => {
          listRef.current?.scrollToEnd(params)
        },
        scrollToOffset: params => {
          listRef.current?.scrollToOffset(params)
        },
        scrollToIndex: params => {
          listRef.current?.scrollToIndex(params)
        },
        getData,
        patchItem,
        resetData,
      }),
      [getData, patchItem, resetData],
    )

    const ListComponent = component || FlatList
    const selectedData = state.mappedData || state.data
    const selectedEndReachedHandler =
      onEndReached === null || typeof onEndReached === 'function'
        ? onEndReached
        : handleEndReached

    return ListComponent !== ScrollView ? (
      <ListComponent
        data={selectedData}
        keyExtractor={keyExtractor || (({ id }) => id.toString())}
        onEndReached={selectedEndReachedHandler}
        onEndReachedThreshold={onEndReachedThreshold || 0.8}
        showsVerticalScrollIndicator={false}
        style={[styles.container, style]}
        contentContainerStyle={listContentStyle}
        ListFooterComponent={renderFooter}
        {...props}
        ref={listRef}
      />
    ) : (
      <ScrollView
        contentContainerStyle={listContentStyle}
        onEndReached={selectedEndReachedHandler}
        onEndReachedThreshold={onEndReachedThreshold || portraitHeight * 0.5}
        {...props}
        ref={listRef}
      >
        {typeof props.ListHeaderComponent === 'function'
          ? props.ListHeaderComponent.call(this)
          : props.ListHeaderComponent}
        {(!Array.isArray(selectedData) || selectedData.length === 0) &&
          (typeof props.ListEmptyComponent === 'function'
            ? props.ListEmptyComponent.call(this)
            : props.ListEmptyComponent)}
        {Array.isArray(selectedData) &&
          selectedData.map((item, index) =>
            props.renderItem?.call(this, { item, index }),
          )}
        {renderFooter.call(this)}
      </ScrollView>
    )
  },
)

const initialState = {
  allDataLoaded: false,
  data: [],
  error: null,
  loading: false,
  mappedData: null,
  meta: null,
}

const reduceData = (data = [], meta = {}, mapData) => {
  return {
    allDataLoaded: meta?.currentPage >= meta?.totalPages,
    data: [...data],
    meta,
    mappedData: typeof mapData === 'function' ? mapData(data) : null,
  }
}

const reduceState = (state, action, mapData) => {
  const meta = action.payload?.meta || state.meta

  switch (action.type) {
    case 'ADD':
      const newData = state.data.concat(action.payload.data)
      return {
        ...state,
        ...reduceData(newData, meta, mapData),
        error: null,
        loading: false,
      }
    case 'ERROR':
      return {
        ...state,
        error: action.payload.error,
        loading: false,
      }
    case 'LOAD':
      return {
        ...state,
        loading: true,
      }
    case 'PATCH':
      const patchedData = [...state.data]
      const itemIndex = patchedData?.findIndex(
        item => item?.[action.payload.key] === action.payload.id,
      )
      if (typeof itemIndex !== 'number' || itemIndex < 0) {
        return state
      }

      const srcItem = state.data[itemIndex]
      const patchedItem =
        typeof srcItem === 'object' && srcItem !== null
          ? { ...srcItem, ...action.payload.item }
          : { ...action.payload.item }
      patchedData.splice(itemIndex, 1, patchedItem)

      return {
        ...state,
        data: patchedData,
        mappedData:
          typeof mapData === 'function'
            ? mapData(patchedData)
            : state.mappedData,
      }

    case 'SET':
      const data = [...action.payload.data]
      return {
        ...state,
        ...reduceData(data, meta, mapData),
        error: null,
        loading: false,
      }
    default:
      throw new Error('Unsupported type')
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: screenPaddingVertical,
    paddingHorizontal: screenPaddingHorizontal,
  },
  footer: {
    height: adapt(56),
    alignItems: 'center',
    justifyContent: 'center',
  },
})
