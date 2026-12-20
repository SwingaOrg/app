import { useHeaderHeight } from '@react-navigation/elements'
import React, { Component } from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { connect } from 'react-redux'

import { Screen, Text, Placeholder } from '../../components'
import { getLoans } from '../../redux'
import { t } from '../../services/language'
import { Colors, Defaults, fonts, Theme, Size, sizes } from '../../style'
import { screenSafeAreaPadding } from '../../style/values'

const loansPlaceholder = require('../../resources/images/placeholder-loans.png')

class Loans extends Component {
  constructor(props) {
    super(props)
    this.state = {
      lastLoanCount: 0,
      activeLends: [],
      activeBorrows: [],
      pastLends: [],
      pastBorrows: [],
    }
  }

  static navigationOptions = {
    headerTransparent: true,
  }

  static getDerivedStateFromProps(props, state) {
    if (props.loans.length === state.lastLoanCount) {
      return null
    }

    let activeLends = []
    let pastLends = []
    let activeBorrows = []
    let pastBorrows = []

    props.loans.forEach(loan => {
      if (loan.userId === props.userId) {
        if (loan.returnedDate) {
          pastLends.push(loan)
        } else {
          activeLends.push(loan)
        }
      } else {
        if (loan.returnedDate) {
          pastBorrows.push(loan)
        } else {
          activeBorrows.push(loan)
        }
      }
    })

    return {
      ...state,
      lastLoanCount: props.loans.length,
      activeLends,
      pastLends,
      activeBorrows,
      pastBorrows,
    }
  }

  componentDidMount() {
    if (!this.props.isLoading) {
      getLoans()
    }
  }

  renderLoan = (loan, index, style = {}) => {
    const { customer, customItem, item, user } = loan
    const userIsCustomer = user.id !== this.props.userId

    const { title: customTitle } = customItem || {}
    const { title: genericTitle } = item || {}

    const loanDirection = userIsCustomer ? t('from') : t('to')
    const loanTitle = customTitle || genericTitle || t('unknown')
    const loanCorrespondent = (userIsCustomer ? user : customer) || {}

    const { firstname, lastname } = loanCorrespondent
    const loanName =
      firstname && lastname ? `${firstname} ${lastname}` : t('unknown')

    const loanText = `${loanTitle} ${loanDirection} ${loanName}`

    return (
      <Text style={[styles.loan, style]} key={index}>
        {loanText}
      </Text>
    )
  }

  renderLoans = (loans, style) => {
    return (
      <View>
        {loans.map((loan, index) => this.renderLoan(loan, index, style))}
      </View>
    )
  }

  renderContent = () => {
    const { activeLends, pastLends, activeBorrows, pastBorrows } = this.state

    return (
      <View style={styles.content}>
        <View style={styles.loansContainer}>
          <Text h2 style={[styles.loansHeader, styles.activeLoan]}>
            {t('loansBorrowed')}
          </Text>
          {activeBorrows.length ? (
            this.renderLoans(activeBorrows)
          ) : (
            <Text style={styles.emptyLoan}>
              {t('loansBorrowedPlaceholder')}
            </Text>
          )}
        </View>

        {pastBorrows.length > 0 && (
          <View style={styles.loansContainer}>
            <Text h4 style={[styles.loansHeader, styles.pastLoansHeader]}>
              {t('loansPrevious')}
            </Text>
            {this.renderLoans(pastBorrows, styles.pastLoan)}
          </View>
        )}

        <View style={styles.loansContainer}>
          <Text h2 style={[styles.loansHeader, styles.activeLoan]}>
            {t('loansLent')}
          </Text>
          {activeLends.length ? (
            this.renderLoans(activeLends)
          ) : (
            <Text style={styles.emptyLoan}>{t('loansLentPlaceholder')}</Text>
          )}
        </View>

        {pastLends.length > 0 && (
          <View style={styles.loansContainer}>
            <Text h4 style={[styles.loansHeader, styles.pastLoansHeader]}>
              {t('loansPrevious')}
            </Text>
            {this.renderLoans(pastLends, styles.pastLoan)}
          </View>
        )}
      </View>
    )
  }

  renderLoader = () => {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size={'small'} />
      </View>
    )
  }

  render() {
    const { loans, isLoading, finishedInitialLoading, hasError } = this.props

    const noContent = loans.length === 0
    const showLoader = isLoading && (noContent || !finishedInitialLoading)
    const showContent = !showLoader && !noContent

    return (
      <Screen
        scrolling
        name={'Loans'}
        style={[
          styles.container,
          {
            paddingTop:
              Defaults.screenPaddingVertical + this.props.headerHeight,
          },
        ]}
      >
        {showContent ? (
          this.renderContent()
        ) : (
          <>
            <Text style={styles.title}>{t('loansMine')}</Text>
            <Placeholder
              title={t('loansPlaceholderTitle')}
              description={t('loansPlaceholderText')}
              image={{ source: loansPlaceholder, width: 250, height: 250 }}
              loading={showLoader}
              error={hasError && t('loansPlaceholderError')}
              style={styles.placeholder}
            />
          </>
        )}
      </Screen>
    )
  }
}

const mapStateToProps = state => {
  return {
    loans: state.loans.data,
    meta: state.loans.meta,
    isLoading: state.loans.isLoading,
    finishedInitialLoading: state.loans.finishedInitialLoading,
    userId: state.user.id,
    hasError:
      state.loans.data.length === 0 &&
      state.loans.finishedInitialLoading &&
      state.loans.hasError,
  }
}

const LoansScreen = props => {
  const headerHeight = useHeaderHeight()
  return <Loans {...props} headerHeight={headerHeight} />
}

export default connect(mapStateToProps)(LoansScreen)

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Defaults.screenPaddingHorizontal,
  },
  content: {
    flex: 1,
  },
  title: {
    ...fonts.h2,
    marginBottom: sizes.L,
  },
  placeholder: {
    justifyContent: 'center',
    paddingBottom: screenSafeAreaPadding + sizes.XXL,
  },
  loansContainer: {
    marginBottom: Size.XL,
  },
  loansHeader: {
    marginBottom: Size.S,
  },
  pastLoansHeader: {},
  loan: {
    color: Theme.onSurface,
    marginBottom: Size.XS,
  },
  pastLoan: StyleSheet.flatten([
    fonts.body1,
    {
      color: Colors.textFaded,
    },
  ]),
  emptyLoan: {
    color: Colors.textFaded,
    fontStyle: 'italic',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
