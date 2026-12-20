// Log through console.tron to prevent Reactotron from being imported here
export const logNotification = (message, data, error) => {
  if (!__DEV__ || typeof console.tron?.display !== 'function') {
    return
  }

  console.tron.display({
    name: 'NOTIFICATION',
    preview: message,
    value: data,
    important: error === true,
  })
}
