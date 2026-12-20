import HTML from '@native-html/render'
import React from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'

import { ModalActions, Text } from '../../components'
import { t } from '../../services/language'
import { fonts, sizes } from '../../style'
import { secondary } from '../../style/colors'
import { cardPaddingHorizontal, cardPaddingVertical } from '../../style/values'
import { adapt } from '../../utils'

const Info = ({
  title,
  text,
  buttonTitle,
  dismiss,
  onDismiss,
  onAccept,
  acceptTitle,
  titleStyle,
  textStyle,
  tagsStyles,
  tintColor,
  tintAll,
}) => {
  const paragraphs = Array.isArray(text) ? text : [text]

  return (
    <ScrollView>
      <View style={styles.content}>
        <Text style={[styles.title, titleStyle]}>{title}</Text>
        {paragraphs.map((paragraph, index) =>
          paragraph.includes('<') ? (
            <HTML
              key={index}
              source={{ html: paragraph }}
              style={styles.text}
              tagsStyles={{
                ...defaultTagStyles,
                ...tagsStyles,
              }}
            />
          ) : (
            <Text key={index} style={[styles.text, textStyle]}>
              {paragraph}
            </Text>
          ),
        )}
      </View>
      <ModalActions
        tintAll={tintAll || false}
        tintColor={tintColor || secondary}
        dismissTitle={buttonTitle || t('ok')}
        onDismiss={() => dismiss(onDismiss)}
        acceptTitle={acceptTitle}
        onAccept={onAccept && (() => dismiss(onAccept))}
      />
    </ScrollView>
  )
}

const defaultTagStyles = {
  p: {
    fontSize: adapt(17),
    marginBottom: sizes.M,
  },
  b: {
    fontSize: adapt(17),
  },
  a: {
    textDecorationLine: 'none',
  },
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: cardPaddingHorizontal,
    paddingVertical: cardPaddingVertical,
  },
  title: {
    ...fonts.h1,
    marginBottom: sizes.L,
  },
  text: {
    marginBottom: sizes.M,
  },
})

export default Info
