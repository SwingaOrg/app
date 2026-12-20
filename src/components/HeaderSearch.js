import React from 'react'
import { StyleSheet, View, TextInput, Platform } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { darkGrey, surface } from '../style/colors'

import { HeaderActionButton } from './HeaderActionButton'
import { HeaderBackButton } from './HeaderBackButton'

/**
 * Header with search bar
 * @param {Object} props - Component properties
 * @param {function} props.onPressBack - On pressing the back button
 */
const headerBarHeight = Platform.OS === 'ios' ? 44 : 56

export const HeaderSearch = React.forwardRef((props, ref) => {
  const { onPressBack, onPressClear, value, showClear, ...inputProps } = props
  const insets = useSafeAreaInsets()

  return (
    <View
      style={[
        styles.container,
        { height: headerBarHeight + insets.top, paddingTop: insets.top },
      ]}
    >
      <View style={styles.header}>
        <HeaderBackButton onPress={onPressBack} style={styles.back} />
        <View style={styles.search}>
          <TextInput
            ref={ref}
            autoFocus={true}
            autoCorrect={false}
            autoCompleteType={'off'}
            allowFontScaling={false}
            clearTextOnFocus={true}
            style={styles.input}
            value={value}
            {...inputProps}
          />
        </View>
        {(typeof showClear === 'boolean' ? showClear : value.length > 0) && (
          <HeaderActionButton
            icon={{ name: 'close' }}
            onPress={onPressClear}
            containerStyle={styles.clear}
          />
        )}
      </View>
    </View>
  )
})

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: surface,
    borderBottomColor: darkGrey,
    borderBottomWidth: 1,
    elevation: 8,
  },
  header: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginRight: 16,
    alignItems: 'center',
    overflow: 'hidden',
    ...Platform.select({
      android: {
        //
      },
      ios: {
        height: 32,
      },
    }),
  },
  input: {
    flex: 1,
    ...Platform.select({
      android: {},
      ios: {},
    }),
  },
  back: {
    position: 'relative',
    left: 8,
  },
  clear: {
    marginRight: 8,
  },
})
