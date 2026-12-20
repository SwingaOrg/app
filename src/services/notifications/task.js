import * as Notifications from 'expo-notifications'
import * as TaskManager from 'expo-task-manager'

export const NOTIFICATION_TASK = 'SWINGA_NOTIFICATION_TASK'

TaskManager.defineTask(
  NOTIFICATION_TASK,
  async ({ data, error, executionInfo }) => {
    if (error) {
      return Notifications.BackgroundNotificationTaskResult.Failed
    }

    // Notification action taps are handled by the response listener once the app is open.
    if (data && !data.actionIdentifier) {
      try {
        const { handleRemoteMessage } = await import('./handleRemoteMessage')
        await handleRemoteMessage(data, executionInfo)
      } catch {
        return Notifications.BackgroundNotificationTaskResult.Failed
      }
    }

    return Notifications.BackgroundNotificationTaskResult.NoData
  },
)

Notifications.registerTaskAsync(NOTIFICATION_TASK).catch(() => {
  // The task is unavailable until a build includes expo-notifications.
})
