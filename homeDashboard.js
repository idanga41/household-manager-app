export const centerCardOptions = [
  { key: 'tasks', label: 'משימות בית' },
  { key: 'shopping', label: 'רשימת קניות' },
  { key: 'payments', label: 'תשלומים לבית' },
  { key: 'documents', label: 'מסמכי בית' },
  { key: 'calendar', label: 'לוח משפחתי' },
  { key: 'providers', label: 'ספקי שירות' },
  { key: 'contacts', label: 'אנשי קשר/חירום' },
];

export const defaultCenterCards = centerCardOptions.map((card) => ({
  key: card.key,
  enabled: ['tasks', 'shopping', 'payments', 'calendar'].includes(card.key),
}));

export function normalizeCenterCards(savedCenterCards) {
  const validKeys = centerCardOptions.map((card) => card.key);

  if (!Array.isArray(savedCenterCards) || savedCenterCards.length === 0) {
    return defaultCenterCards;
  }

  const nextCards = [];
  const seenKeys = new Set();

  savedCenterCards.forEach((item) => {
    const key = typeof item?.key === 'string' ? item.key : null;

    if (!key || !validKeys.includes(key) || seenKeys.has(key)) {
      return;
    }

    nextCards.push({
      key,
      enabled: item.enabled !== false,
    });
    seenKeys.add(key);
  });

  validKeys.forEach((key) => {
    if (!seenKeys.has(key)) {
      const fallback = defaultCenterCards.find((card) => card.key === key);
      nextCards.push({ key, enabled: fallback ? fallback.enabled : true });
    }
  });

  return nextCards;
}
