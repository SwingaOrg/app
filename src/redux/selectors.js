export const Selectors = {
  backlog: state => state.log.backlog,
  messages: state => state.messages.data,
  settings: state => state.settings,
  userId: state => state.user.id,
}

export const selectGroupsData = ({ groups }) => groups.data || []

export const selectShowCommercial = ({ user }) =>
  user.showCommercialItems ?? true

export const selectItemsMeta = ({ items }) => items.meta
export const selectItemsLoading = ({ items }) => items.isLoading

export const selectLoansMeta = ({ loans }) => loans.meta
export const selectLoansLoading = ({ loans }) => loans.isLoading

export const selectNeighboursMeta = ({ neighbours }) => neighbours.meta
export const selectNeighboursLoading = ({ neighbours }) => neighbours.isLoading

export const selectSession = ({ session }) => session
export const selectSettingsFlags = ({ settings }) => settings.flags || {}
export const selectSettingsFilters = ({ settings }) => settings.filters || {}

export const selectNeighboursFilter = ({ settings }) =>
  settings.filters?.neighbours || {
    groups: null,
    includeNeighbours: true,
  }
export const selectNearbyItemsFilter = ({ settings }) =>
  settings.filters?.nearbyItems || {
    distance: 5,
    groups: [],
    includeNeighbours: true,
  }

export const selectUserInOpenArea = ({ user }) => !!user?.inOpenArea
