import { StyleSheet } from 'react-native'

import { Colors, Defaults, Size } from '../../../style'

export default StyleSheet.create({
  container: {
    flex: 1,
  },
  modalContainer: {
    padding: 0,
  },
  modalContent: {
    padding: Size.L,
  },
  modalTitle: {
    marginBottom: Size.S,
    fontWeight: 'bold',
  },
  modalText: {
    marginBottom: Size.M,
  },
  modalFooter: {
    margin: Defaults.buttonRowPadding,
  },
  modalButtonRow: {
    marginBottom: 0,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  modalCheckbox: {
    margin: 0,
    padding: 0,
    backgroundColor: Colors.transparent,
    borderRadius: 0,
    borderWidth: 0,
  },
})
