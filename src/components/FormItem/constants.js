import { modify, Theme } from '../../style'

export const FORM_ITEM_RADIUS = 0
export const FORM_ITEM_PADDING_HORIZONTAL = modify(12)

export const FORM_ITEM_LABEL_HEIGHT = modify(20)
export const FORM_ITEM_INPUT_HEIGHT = modify(36)
export const FORM_ITEM_ERROR_HEIGHT = modify(20)
export const FORM_ITEM_ERROR_COLOR = Theme.error

export const FORM_ITEM_CONTENT_HEIGHT =
  FORM_ITEM_LABEL_HEIGHT + FORM_ITEM_INPUT_HEIGHT
export const FORM_ITEM_HEIGHT =
  FORM_ITEM_LABEL_HEIGHT + FORM_ITEM_INPUT_HEIGHT + FORM_ITEM_ERROR_HEIGHT
