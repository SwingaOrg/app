import { LogUtils, debugEnabled } from '../utils'

const createScriptService = () => {
  let queue = []
  let scriptIteration = 10
  let activeScript = null

  const log = (message, values, error) => {
    if (!debugEnabled) {
      return
    }
    const { id, params, type, ...script } = values || {}

    LogUtils.display({
      name: 'SCRIPT',
      preview: message,
      value: {
        id,
        type,
        params,
        ...(script.error ? { error: script.error } : {}),
      },
      important: error === true,
    })
  }

  // Runs script
  const runScript = async script => {
    if (!script) {
      return
    }
    const { id, type, promise, params } = script
    const { clearQueueOnStart, clearQueueOnFinish, onFinish } = params || {}
    activeScript = script

    if (clearQueueOnStart) {
      clearQueue()
    }

    try {
      log(`Running ${type}`, script)
      await promise({ scriptId: id, runAfter: id })
      log(`Finished ${type}`, script)
    } catch (error) {
      log(`Failed ${type}`, { ...script, error }, true)
    }

    if (typeof onFinish === 'function') {
      await onFinish()
    }
    if (clearQueueOnFinish) {
      clearQueue()
    }

    activeScript = null
    return
  }

  const processQueue = async () => {
    if (queue.length === 0 || activeScript) return

    const script = queue[0]
    queue.splice(0, 1)

    await runScript(script)
    processQueue()
  }

  /**
   * Adds a script to the queue
   * @param {function} script - Script to add
   * @param {Object} options - Additional script options
   * @param {number} options.id - Custom id
   * @param {boolean} options.allowMultiple - Allows multiple scripts in queue of the current type
   * @param {number} options.priority - A higher priority script will replace other instances
   * @param {boolean} options.takeLatest - If true will prioritize the last script in the queue
   * @param {boolean} options.runNext - Will set the script first in queue
   * @param {number} options.runAfter - Sets the script to run after given id
   * @param {boolean} options.clearQueueOnFinish - Clears the script queue on finishing
   * @param {boolean} options.clearQueueOnStart - Clears the script queue on running
   * @param {function} options.onFinish - Function to run on finishing
   * @param {number} wait - Time to wait before running next script
   */
  const addScript = (script, options, wait = false) => {
    const { type, promise } = script
    const params = {
      ...script.params,
      ...options,
    }

    if (!type) {
      log('Missing Type Error', script, true)
      return null
    } else if (!promise) {
      log('Missing Promise Error', script, true)
      return null
    }

    const {
      id: paramId,
      allowMultiple,
      priority,
      takeLatest,
      runNext,
      runAfter,
    } = params
    let replaceIndex = -1

    // If script is flagged to prevent multiple instances, check if one already exists in queue
    if (allowMultiple === false) {
      if (activeScript && activeScript.type === type) {
        log(`Ignoring ${type}`, script, true)
        return null
      }

      for (let i = 0; i < queue.length; i++) {
        const queuedScript = queue[i]
        if (type === queuedScript.type) {
          if (priority <= queuedScript.priority && takeLatest === false) {
            log(
              `Ignoring ${type}`,
              { script, queued: queue.map(q => q.type) },
              true,
            )
            return null
          } else {
            log(`Replacing ${queue[i].type}`, queue[i], true)
            replaceIndex = i
            break
          }
        }
      }
    }

    if (runNext && paramId) {
      console.warn(
        'Script id was provided, but runNext automatically sets script id to 1',
      )
    }
    if (runNext && runAfter) {
      console.warn(
        'runAfter was provided, but runNext automatically sets script id to 1',
      )
    }

    const autoId = runNext ? 1 : runAfter ? runAfter + 1 : null
    const customId = autoId || paramId
    const scriptId = customId || scriptIteration
    const newScript = { ...script, id: scriptId, params }
    scriptIteration += customId ? 0 : 10

    if (replaceIndex >= 0) {
      queue[replaceIndex] = newScript
    } else {
      queue.push(newScript)
    }

    log(`Added ${type}`, newScript)
    queue = queue.sort((a, b) => a.id - b.id)

    if (!wait) {
      processQueue()
    }

    return scriptId
  }

  // Remove script by id
  const removeScript = id => {
    if (!id) return

    const script = queue.find(script => script.id !== id)

    if (!script) {
      return log(`No script in queue with id '${id}'`)
    }

    const newQueue = queue.filter(script => script.id !== id)

    if (newQueue.length !== queue.length) {
      log(`Removing ${script.type}`, script, false)
      queue = newQueue
      return true
    } else {
      log(`Could not remove ${script.type}`, script, true)
      return false
    }
  }

  // Remove all scripts from queue
  const clearQueue = () => {
    queue = []
  }

  return {
    add: addScript,
    remove: removeScript,
    clearQueue,
  }
}

export const Scripts = createScriptService()
