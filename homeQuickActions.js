import { colors } from './theme';

export const quickActionOptions = [
  { key: 'expense', label: 'הוספת הוצאה', icon: '+', tint: colors.terracotta },
  { key: 'shopping', label: 'רשימת קניות', icon: '=', tint: colors.clay },
  { key: 'tasks', label: 'משימות בית', icon: '*', tint: colors.sage },
  { key: 'payments', label: 'תשלומים', icon: '#', tint: colors.goldDeep },
  { key: 'income', label: 'הכנסה חדשה', icon: '$', tint: colors.goldDeep },
  { key: 'reports', label: 'דוחות', icon: '@', tint: colors.sage },
];

export const defaultQuickActions = quickActionOptions.map((action) => ({
  key: action.key,
  enabled: true,
}));

export function normalizeQuickActions(savedQuickActions) {
  const validKeys = quickActionOptions.map((action) => action.key);

  if (!Array.isArray(savedQuickActions) || savedQuickActions.length === 0) {
    return defaultQuickActions;
  }

  const nextActions = [];
  const seenKeys = new Set();

  savedQuickActions.forEach((item) => {
    const key = typeof item?.key === 'string' ? item.key : null;

    if (!key || !validKeys.includes(key) || seenKeys.has(key)) {
      return;
    }

    nextActions.push({
      key,
      enabled: item.enabled !== false,
    });
    seenKeys.add(key);
  });

  validKeys.forEach((key) => {
    if (!seenKeys.has(key)) {
      nextActions.push({ key, enabled: true });
    }
  });

  return nextActions;
}
