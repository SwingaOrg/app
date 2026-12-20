export const ScriptPriority = {
  HIGH: 100,
  LOW: 0,
}

export const defaultScriptParams = {
  allowMultiple: false,
  clearQueueOnStart: false,
  clearQueueOnFinish: false,
  priority: ScriptPriority.LOW,
  takeLatest: false,
  runNext: false,
  runAfter: null,
  onFinish: null,
}

export const createScript = ({ type, promise, params }) => {
  if (typeof type !== 'string' || !promise) return null

  return {
    type,
    promise,
    params: { ...defaultScriptParams, ...params },
  }
}
