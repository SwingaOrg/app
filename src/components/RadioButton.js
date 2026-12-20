import React, { memo } from 'react'

import { modify } from '../style'
import { onSurface, blackDisabled } from '../style/colors'

import { Icon } from './Icon'
import { ToggleableButton } from './ToggleableButton'

const defaultSize = modify(24)

export const RadioButton = memo(
  ({ iconSize, checkedColor, uncheckedColor, ...props }) => {
    const Checked = (
      <Icon
        name="radio-button-checked"
        size={iconSize || defaultSize}
        color={checkedColor || onSurface}
      />
    )
    const Unchecked = (
      <Icon
        name={'radio-button-unchecked'}
        size={iconSize || defaultSize}
        color={uncheckedColor || blackDisabled}
      />
    )

    return (
      <ToggleableButton
        checkedComponent={Checked}
        uncheckedComponent={Unchecked}
        {...props}
      />
    )
  },
  (prevProps, nextProps) => {
    return prevProps.checked === nextProps.checked
  },
)
