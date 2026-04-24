import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';

const isExpoGo = Constants.appOwnership === 'expo';
const weekdayMap = {
  'א׳': 1,
  'ב׳': 2,
  'ג׳': 3,
  'ד׳': 4,
  'ה׳': 5,
  'ו׳': 6,
  'ש׳': 7,
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function getReminderOffsetMs(reminder) {
  switch (reminder) {
    case '15 דקות לפני':
      return 15 * 60 * 1000;
    case '30 דקות לפני':
      return 30 * 60 * 1000;
    case 'שעה לפני':
      return 60 * 60 * 1000;
    case 'יום לפני':
      return 24 * 60 * 60 * 1000;
    case 'בזמן':
    default:
      return 0;
  }
}

function parseDateAndTimeToDate(dateString, timeString) {
  const [day, month, year] = dateString.split('/').map((value) => Number(value));
  const [hour, minute] = timeString.split(':').map((value) => Number(value));

  const date = new Date();
  date.setFullYear(year, month - 1, day);
  date.setHours(hour, minute, 0, 0);
  return date;
}

function getAdjustedTriggerFromTime(timeString, reminder) {
  const [hour, minute] = timeString.split(':').map((value) => Number(value));
  const base = new Date();
  base.setHours(hour, minute, 0, 0);
  const adjusted = new Date(base.getTime() - getReminderOffsetMs(reminder));

  return {
    hour: adjusted.getHours(),
    minute: adjusted.getMinutes(),
    weekdayOffset: adjusted.getDate() < base.getDate() ? -1 : 0,
  };
}

function shiftWeekday(weekday, offset) {
  if (!offset) {
    return weekday;
  }

  if (weekday === 1) {
    return 7;
  }

  return weekday - 1;
}

export async function ensureNotificationPermissionsAsync() {
  if (isExpoGo) {
    return false;
  }

  try {
    const existing = await Notifications.getPermissionsAsync();

    if (existing.granted || existing.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
      return true;
    }

    const requested = await Notifications.requestPermissionsAsync();
    return requested.granted || requested.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
  } catch (error) {
    console.warn('Failed to request notification permissions', error);
    return false;
  }
}

async function scheduleWeeklyNotificationsAsync(task, content) {
  const weekdays = Array.isArray(task.weekdays) ? task.weekdays : [];

  if (weekdays.length === 0 || !task.time) {
    return {
      notificationIds: [],
      notificationState: 'pending_supported_schedule',
    };
  }

  const adjusted = getAdjustedTriggerFromTime(task.time, task.reminder);
  const notificationIds = [];

  for (const weekdayLabel of weekdays) {
    const mappedWeekday = weekdayMap[weekdayLabel];

    if (!mappedWeekday) {
      continue;
    }

    const id = await Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: shiftWeekday(mappedWeekday, adjusted.weekdayOffset),
        hour: adjusted.hour,
        minute: adjusted.minute,
      },
    });

    notificationIds.push(id);
  }

  return {
    notificationIds,
    notificationState: notificationIds.length > 0 ? 'scheduled' : 'pending_supported_schedule',
  };
}

export async function scheduleTaskReminderAsync(task) {
  if (isExpoGo) {
    return {
      notificationIds: [],
      notificationState: 'expo_go_not_supported',
    };
  }

  try {
    const hasPermission = await ensureNotificationPermissionsAsync();

    if (!hasPermission) {
      return {
        notificationIds: [],
        notificationState: 'permission_denied',
      };
    }

    const content = {
      title: 'תזכורת לבית',
      body: task.title,
      data: {
        taskId: task.id,
        screen: 'tasks',
      },
    };

    if (task.type === 'one-time' && task.date && task.time) {
      const scheduledDate = parseDateAndTimeToDate(task.date, task.time);
      const triggerDate = new Date(scheduledDate.getTime() - getReminderOffsetMs(task.reminder));

      if (triggerDate <= new Date()) {
        return {
          notificationIds: [],
          notificationState: 'in_past',
        };
      }

      const id = await Notifications.scheduleNotificationAsync({
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
        },
      });

      return {
        notificationIds: [id],
        notificationState: 'scheduled',
      };
    }

    if (task.type === 'recurring' && task.frequency === 'יומי' && task.time) {
      const adjusted = getAdjustedTriggerFromTime(task.time, task.reminder);

      const id = await Notifications.scheduleNotificationAsync({
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: adjusted.hour,
          minute: adjusted.minute,
        },
      });

      return {
        notificationIds: [id],
        notificationState: 'scheduled',
      };
    }

    if (task.type === 'recurring' && task.time) {
      return scheduleWeeklyNotificationsAsync(task, content);
    }

    return {
      notificationIds: [],
      notificationState: 'pending_supported_schedule',
    };
  } catch (error) {
    console.warn('Failed to schedule task reminder', error);
    return {
      notificationIds: [],
      notificationState: 'error',
    };
  }
}

export async function cancelTaskNotificationsAsync(notificationIds = []) {
  if (isExpoGo) {
    return;
  }

  try {
    await Promise.all(notificationIds.map((notificationId) => Notifications.cancelScheduledNotificationAsync(notificationId)));
  } catch (error) {
    console.warn('Failed to cancel task notifications', error);
  }
}
