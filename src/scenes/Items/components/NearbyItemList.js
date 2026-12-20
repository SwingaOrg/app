import React, { Component } from 'react'
import { FlatList, StyleSheet, View } from 'react-native'

import { Text } from '../../../components'
import { Defaults, Size } from '../../../style'

import { NearbyItem } from './NearbyItem'

export class NearbyItemList extends Component {
  renderItem = (item, index, itemCount) => {
    const { title, id, potentialLenders, images, imageUrl } = item
    const recipientIds = potentialLenders.map(a => a.userId)
    const itemGap =
      index < itemCount - 1
        ? this.props.itemGap
          ? this.props.itemGap
          : Size.S
        : Size.S

    const isCommercial =
      item.isCommercial ?? !!item.potentialLenders[0]?.isCommercial

    const imageSelect = images?.default?.url || images?.url || imageUrl

    const closestItemDistance = Math.max(
      item.potentialLenders.sort((a, b) => a.distance - b.distance)?.[0]
        ?.distance || 0,
      0.1,
    )

    const roundedDistance =
      closestItemDistance > 100
        ? Math.ceil(closestItemDistance)
        : closestItemDistance

    const distanceUnit = closestItemDistance >= 1 ? 'km' : 'm'
    const distanceText = `${roundedDistance * (distanceUnit === 'm' ? 1000 : 1)} ${distanceUnit}`

    return (
      <NearbyItem
        title={title}
        userCount={item.potentialLenders.length}
        distanceToClosest={distanceText}
        image={imageSelect}
        isCommercial={isCommercial}
        commercialLogotype={potentialLenders[0]?.logotype}
        commercialName={potentialLenders[0]?.name}
        commercialPrice={potentialLenders[0]?.price?.trim?.() || null}
        key={index.toString()}
        onPress={() =>
          this.props.onItemPress({
            itemId: id,
            itemTitle: title,
            recipients: potentialLenders,
            recipientIds: recipientIds,
            receiver: potentialLenders[0].name,
            receiverCount: potentialLenders.length - 1,
            isCommercial: isCommercial,
          })
        }
        containerStyle={{ marginRight: itemGap }}
      />
    )
  }

  render() {
    const listPadding = this.props.listPadding ? this.props.listPadding : Size.M
    const itemCount = Array.isArray(this.props.items)
      ? this.props.items.length
      : 0
    const containerStyle = [styles.container, this.props.style]

    return (
      <View style={containerStyle}>
        {this.props.title && (
          <Text h3 style={styles.title}>
            {this.props.title}
          </Text>
        )}
        <View style={styles.listContainer}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={this.props.items}
            renderItem={({ item, index }) =>
              this.renderItem(item, index, itemCount)
            }
            keyExtractor={(item, index) => index.toString()}
            ListHeaderComponent={<View style={{ width: listPadding }} />}
            ListFooterComponent={<View style={{ width: listPadding }} />}
          />
        </View>
      </View>
    )
  }
}

const styles = StyleSheet.create({
  container: {},
  listContainer: {
    flexDirection: 'row',
  },
  title: {
    marginLeft: Defaults.screenPaddingHorizontal,
    marginBottom: Size.S,
  },
})
