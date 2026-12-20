import { memo } from 'react'
import { StyleSheet, View } from 'react-native'

import { Image, Date } from '../../../components/'
import { screenWidth } from '../../../style/values'
import { adapt } from '../../../utils'

import FullscreenImageModal from './FullscreenImageModal'
import IncomingMessage from './IncomingMessage'

export default memo(
  ({ item, style }) => {
    const { urlLarge, urlMedium } = item.images[0]
    const hasBody = item.body?.trim().length > 0

    return (
      <>
        {hasBody && (
          <IncomingMessage
            id={item.id}
            body={item.body}
            date={item.createdAt}
            style={style}
          />
        )}

        <View style={[styles.container, style]}>
          <View style={styles.messageContainer}>
            <FullscreenImageModal url={urlLarge}>
              <Image style={styles.image} source={{ uri: urlMedium }} />
            </FullscreenImageModal>
          </View>
          {!hasBody && <Date date={item.createdAt} align={'left'} />}
        </View>
      </>
    )
  },
  (props, nextProps) => {
    return props.id === nextProps.id && props.updatedAt === nextProps.updatedAt
  },
)

const styles = StyleSheet.create({
  container: {},
  messageContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginRight: adapt(64),
  },
  image: {
    width: adapt(screenWidth / 2 - 25),
    height: adapt(256),
  },
})
