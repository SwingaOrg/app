import React, { Component } from 'react'
import { FlatList, StyleSheet, View } from 'react-native'

import { Text } from '../../../components/Text'
import { Defaults } from '../../../style'
import { sizes } from '../../../style/values'

import { CompanyIcon } from './CompanyIcon'

export class CompanyList extends Component {
  renderIcon = (company, index) => {
    return <CompanyIcon company={company} key={index} />
  }

  render() {
    return (
      <View style={styles.container}>
        <View>
          <Text h3 style={styles.title}>
            {'Företag och föreningar'}
          </Text>
        </View>
        <View style={styles.listContainer}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={this.props.data}
            renderItem={({ item, index }) => this.renderIcon(item, index)}
          />
        </View>
      </View>
    )
  }
}

const styles = StyleSheet.create({
  container: {
    marginBottom: sizes.XL,
  },
  listContainer: {},
  title: {
    marginLeft: Defaults.screenPaddingHorizontal,
    marginBottom: sizes.S,
  },
})
