import React, { memo } from 'react'
import { StyleSheet, View } from 'react-native'

import { Date } from '../../../components/'
import { adapt } from '../../../utils'

import AutoSizedImage from './AutoSizedImage'
import FullscreenImageModal from './FullscreenImageModal'
import OutgoingMessage from './OutgoingMessage'

export default memo(
  ({ item, style }) => {
    const { urlLarge, urlMedium } = item.images[0]
    const hasBody = item.body?.trim().length > 0

    return (
      <>
        {hasBody && (
          <OutgoingMessage
            id={item.id}
            body={item.body}
            date={item.createdAt}
            style={style}
          />
        )}

        <View style={[styles.container, style]}>
          <View style={styles.messageContainer}>
            <FullscreenImageModal url={urlLarge}>
              <AutoSizedImage
                style={styles.image}
                source={{ uri: urlMedium }}
              />
            </FullscreenImageModal>
          </View>
          {!hasBody && <Date date={item.createdAt} align={'right'} />}
        </View>
      </>
    )
  },
  (props, nextProps) => {
    return props.id === nextProps.id && props.updatedAt === nextProps.updatedAt
  },
)

const styles = StyleSheet.create({
  container: {
    justifyContent: 'flex-end',
  },
  messageContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginLeft: adapt(64),
  },
  image: {
    height: adapt(100),
    borderRadius: adapt(4),
  },
})
