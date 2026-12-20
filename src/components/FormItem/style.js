import { Platform, StyleSheet } from 'react-native'

import { Colors, fonts, modify } from '../../style'

import {
  FORM_ITEM_RADIUS,
  FORM_ITEM_PADDING_HORIZONTAL,
  FORM_ITEM_CONTENT_HEIGHT,
  FORM_ITEM_LABEL_HEIGHT,
  FORM_ITEM_INPUT_HEIGHT,
  FORM_ITEM_ERROR_HEIGHT,
  FORM_ITEM_ERROR_COLOR,
  FORM_ITEM_HEIGHT,
} from './constants'

const CONTENT_HEIGHT_TOP = FORM_ITEM_CONTENT_HEIGHT
const CONTENT_HEIGHT_BOTTOM = FORM_ITEM_ERROR_HEIGHT

export const FormItemStyle = StyleSheet.create({
  container: {
    // Placeholder
    height: FORM_ITEM_HEIGHT,
  },
  contentTop: {
    height: CONTENT_HEIGHT_TOP,
    borderTopLeftRadius: FORM_ITEM_RADIUS,
    borderTopRightRadius: FORM_ITEM_RADIUS,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.25)',
    backgroundColor: Colors.white,
  },
  contentBottom: {
    height: CONTENT_HEIGHT_BOTTOM,
  },

  labelContainer: {
    height: FORM_ITEM_LABEL_HEIGHT,
    paddingLeft: FORM_ITEM_PADDING_HORIZONTAL,
    paddingRight: FORM_ITEM_PADDING_HORIZONTAL,
    justifyContent: 'flex-end',
  },
  labelText: StyleSheet.flatten([
    fonts.caption,
    {
      color: Colors.blackLightEmphasis,
      margin: 0,
      padding: 0,
    },
  ]),
  inputContainer: {
    height: FORM_ITEM_INPUT_HEIGHT,
    paddingLeft: FORM_ITEM_PADDING_HORIZONTAL,
    paddingRight: FORM_ITEM_PADDING_HORIZONTAL,
  },
  inputText: StyleSheet.flatten([
    fonts.textField,
    {
      margin: 0,
      padding: 0,
      paddingTop: Platform.OS === 'ios' ? modify(6) : 0, // extra top padding on iOS
    },
  ]),

  errorContainer: {
    height: FORM_ITEM_ERROR_HEIGHT,
    paddingLeft: FORM_ITEM_PADDING_HORIZONTAL,
    paddingRight: FORM_ITEM_PADDING_HORIZONTAL,
    justifyContent: 'center',
  },
  errorText: StyleSheet.flatten([
    fonts.caption,
    {
      margin: 0,
      padding: 0,
      color: FORM_ITEM_ERROR_COLOR,
      textAlignVertical: 'bottom',
    },
  ]),

  touchable: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
})
