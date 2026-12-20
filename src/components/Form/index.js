import React, { Component } from 'react'
import { StyleSheet, View } from 'react-native'

export class Form extends Component {
  constructor(props) {
    super(props)
    this.validate = this.validate.bind(this)
    this.mapChildren = this.mapChildren.bind(this)

    // Component data that at the moment shouldn't trigger a re-render
    this.formData = props.formData || {}
    this.dataOutput = null
    this.isValid = false
  }

  setError = errors => {
    if (!errors) return
    const array = Array.isArray(errors) ? errors : [errors]

    array.forEach(error => {
      if (error.key && this.refs.hasOwnProperty(error.key)) {
        if (error.error && typeof error.error === 'string') {
          this.refs[error.key].setError(error.error)
        }
      }
    })
  }

  getValue = (key, text) => {
    if (!this.refs.hasOwnProperty(key)) return null
    return this.refs[key].getValue()
  }

  setValue = (key, text) => {
    console.tron.log('setValue', key, text)
    if (!this.refs.hasOwnProperty(key)) return
    this.refs[key].setValue(text)
  }

  focus = formKey => {
    if (this.refs[formKey]) {
      this.refs[formKey].focus()
    }
  }

  blur = formKey => {
    if (this.refs[formKey]) {
      this.refs[formKey].blur()
    }
  }

  // Iterate through- and validate all FormItem children
  validate() {
    // Create new empty data object and default-value validation status
    let newData = {}
    let isValid = true

    Object.keys(this.refs).forEach(key => {
      // Validate child form item, store item input and flag if invalid
      const inputValue = this.refs[key].validate()
      newData[key] = inputValue ? inputValue : null
      if (!inputValue) {
        isValid = false
      }
    })

    this.dataOutput = newData
    this.isValid = isValid

    // Return new form data if valid, else null
    return isValid ? newData : null
  }

  // Map through all form child components
  mapChildren(component) {
    // Return component if no props
    if (!component.hasOwnProperty('props')) return component

    // Separate children from other properties
    const { props } = component
    const { children, ...otherProps } = props

    // Map children to append settings from Form
    const childArray = children == null ? [] : React.Children.toArray(children)
    const mappedChildren = childArray.map(child => {
      if (!child.props) return child

      // Check if child has formKey-property
      if (!child.props.formKey) {
        return this.mapChildren(child)
      }

      // Deconstruct child, append props from formData if available and return cloned component
      const { props: childProps, ...childComponent } = child
      const { children: childChildren, ...otherChildProps } = childProps
      const { formKey } = otherChildProps

      const itemData = this.formData.hasOwnProperty(formKey)
        ? this.formData[formKey]
        : {}
      const validator = otherChildProps.validator
        ? otherChildProps.validator
        : itemData.hasOwnProperty('validator')
          ? itemData.validator
          : () => {
              return null
            }
      const onSubmit = otherChildProps.onSubmitEditing
        ? otherChildProps.onSubmitEditing
        : itemData.hasOwnProperty('nextKey')
          ? () => this.focus(itemData['nextKey'])
          : null

      const modifiedChildProps = {
        ...otherChildProps,
        ref: formKey,
        key: formKey,
        formKey,
        validator: validator,
        onSubmitEditing: onSubmit,
      }

      return React.cloneElement(
        childComponent,
        modifiedChildProps,
        Array.isArray(childChildren) && childChildren.length === 1
          ? childChildren[0]
          : childChildren,
      )
    })

    // Return clone of child component properties and modified children
    return children == null
      ? component
      : React.cloneElement(
          component,
          otherProps,
          Array.isArray(mappedChildren) && mappedChildren.length === 1
            ? mappedChildren[0]
            : mappedChildren,
        )
  }

  render() {
    // Separate children and remaining properties from Form
    const mapped = this.mapChildren(this)
    const { children, ...formProps } = mapped.props
    const style = StyleSheet.flatten([styles.formContainer, formProps.style])

    return (
      <View {...formProps} style={style}>
        {children}
      </View>
    )
  }
}

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    flexDirection: 'column',
    width: '100%',
  },
})

export const FormStyle = styles
