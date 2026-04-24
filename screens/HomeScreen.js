import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import QuickActionButton from '../components/QuickActionButton';
import SummaryCard from '../components/SummaryCard';
import { quickActionOptions } from '../homeQuickActions';
import { colors, radius, spacing } from '../theme';

function formatCurrency(amount) {
  return new Intl.NumberFormat('he-IL', {
    style: 'currency',
    currency: 'ILS',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatTodayLabel() {
  return new Intl.DateTimeFormat('he-IL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date());
}

function formatShortDate(dateText) {
  if (!dateText) {
    return 'ללא תאריך';
  }

  const parsed = new Date(dateText);

  if (Number.isNaN(parsed.getTime())) {
    return dateText;
  }

  return new Intl.DateTimeFormat('he-IL', {
    day: '2-digit',
    month: '2-digit',
  }).format(parsed);
}

function getUpcomingEvent(events) {
  const now = new Date();

  return [...events]
    .filter((event) => event.date)
    .map((event) => ({
      ...event,
      sortDate: new Date(`${event.date}T${event.time || '00:00'}`),
    }))
    .filter((event) => !Number.isNaN(event.sortDate.getTime()) && event.sortDate >= now)
    .sort((left, right) => left.sortDate.getTime() - right.sortDate.getTime())[0];
}

function getUrgentDocument(documents) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  return [...documents]
    .filter((document) => document.expiryDate)
    .map((document) => {
      const parsed = new Date(document.expiryDate);
      const target = Number.isNaN(parsed.getTime())
        ? null
        : new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());

      return {
        ...document,
        daysLeft: target === null ? null : Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)),
      };
    })
    .filter((document) => document.daysLeft !== null)
    .sort((left, right) => left.daysLeft - right.daysLeft)[0];
}

function buildDashboardCards({
  tasks,
  shoppingItems,
  payments,
  houseDocuments,
  familyEvents,
  serviceProviders,
  emergencyContacts,
}) {
  const openTasks = tasks.filter((task) => !task.completed);
  const pendingShoppingItems = shoppingItems.filter((item) => !item.completed);
  const openPayments = payments.filter((payment) => !payment.paid);
  const urgentDocument = getUrgentDocument(houseDocuments);
  const upcomingEvent = getUpcomingEvent(familyEvents);
  const favoriteProviders = serviceProviders.filter((provider) => provider.isFavorite);

  return [
    {
      key: 'tasks',
      title: 'משימות בית',
      accent: colors.goldDeep,
      primaryValue: `${openTasks.length}`,
      primaryLabel: 'פתוחות כרגע',
      secondaryText: openTasks.length > 0 ? `המשימה הבאה: ${openTasks[0].title}` : 'אין משימות פתוחות כרגע',
      actionText: 'לניהול משימות',
    },
    {
      key: 'shopping',
      title: 'רשימת קניות',
      accent: colors.terracotta,
      primaryValue: `${pendingShoppingItems.length}`,
      primaryLabel: 'פריטים שמחכים',
      secondaryText: pendingShoppingItems.length > 0 ? `הפריט הבא: ${pendingShoppingItems[0].name}` : 'הרשימה נקייה כרגע',
      actionText: 'לרשימת קניות',
    },
    {
      key: 'payments',
      title: 'תשלומים לבית',
      accent: colors.sage,
      primaryValue: `${openPayments.length}`,
      primaryLabel: 'תשלומים פתוחים',
      secondaryText: openPayments.length > 0 ? `הקרוב ביותר: ${openPayments[0].title}` : 'אין תשלומים פתוחים כרגע',
      actionText: 'לניהול תשלומים',
    },
    {
      key: 'documents',
      title: 'מסמכי בית',
      accent: colors.clay,
      primaryValue: `${houseDocuments.length}`,
      primaryLabel: 'מסמכים שמורים',
      secondaryText: urgentDocument ? `דורש תשומת לב: ${urgentDocument.title}` : 'עדיין לא שמרתם מסמכים',
      actionText: 'למסמכי הבית',
    },
    {
      key: 'calendar',
      title: 'לוח משפחתי',
      accent: colors.goldDeep,
      primaryValue: `${familyEvents.length}`,
      primaryLabel: 'אירועים בלוח',
      secondaryText: upcomingEvent ? `הקרוב הבא: ${upcomingEvent.title}` : 'עדיין אין אירועים בלוח',
      actionText: 'ללוח המשפחתי',
    },
    {
      key: 'providers',
      title: 'ספקי שירות',
      accent: colors.terracotta,
      primaryValue: `${serviceProviders.length}`,
      primaryLabel: 'ספקים בבית',
      secondaryText: favoriteProviders.length > 0 ? `${favoriteProviders.length} ספקים מסומנים כמועדפים` : 'עוד לא סומנו ספקים מועדפים',
      actionText: 'לספקי שירות',
    },
    {
      key: 'contacts',
      title: 'אנשי קשר/חירום',
      accent: colors.sage,
      primaryValue: `${emergencyContacts.length}`,
      primaryLabel: 'אנשי קשר שמורים',
      secondaryText: emergencyContacts.length > 0 ? `ראשון ברשימה: ${emergencyContacts[0].name}` : 'עדיין אין אנשי קשר שמורים',
      actionText: 'לאנשי קשר',
    },
  ];
}

export default function HomeScreen({
  expenses,
  incomes,
  payments,
  serviceProviders,
  houseDocuments,
  familyEvents,
  emergencyContacts,
  tasks,
  shoppingItems,
  monthlyBudget,
  homeName,
  householdMembers,
  quickActions,
  centerCards,
  onEditExpense,
  onNavigate,
}) {
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalIncomes = incomes.reduce((sum, income) => sum + income.amount, 0);
  const budgetRemaining = monthlyBudget - totalExpenses;
  const latestExpenses = expenses.slice(0, 4);
  const openPayments = payments.filter((payment) => !payment.paid);
  const pendingShoppingItems = shoppingItems.filter((item) => !item.completed);
  const openTasks = tasks.filter((task) => !task.completed);
  const urgentDocument = getUrgentDocument(houseDocuments);
  const upcomingEvent = getUpcomingEvent(familyEvents);
  const primaryMember = householdMembers.find((member) => member.role === 'אני') || householdMembers[0];
  const favoriteProvider = serviceProviders.find((provider) => provider.isFavorite) || serviceProviders[0];
  const primaryEmergencyContact = emergencyContacts[0];
  const dashboardCards = buildDashboardCards({
    tasks,
    shoppingItems,
    payments,
    houseDocuments,
    familyEvents,
    serviceProviders,
    emergencyContacts,
  });
  const visibleQuickActions = (Array.isArray(quickActions) ? quickActions : [])
    .filter((action) => action.enabled !== false)
    .map((action) => quickActionOptions.find((option) => option.key === action.key))
    .filter(Boolean);
  const visibleCenterCards = (Array.isArray(centerCards) ? centerCards : [])
    .filter((card) => card.enabled !== false)
    .map((card) => dashboardCards.find((option) => option.key === card.key))
    .filter(Boolean);
  const todayLabel = formatTodayLabel();
  const todayTasks = openTasks.filter((task) => task.type === 'one-time' && task.date === todayLabel);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.backgroundOrbTop} />
      <View style={styles.backgroundOrbBottom} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroBadgeGroup}>
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>{homeName || 'בית שלי'}</Text>
              </View>
              <Pressable onPress={() => onNavigate('menu')} style={({ pressed }) => [styles.menuButton, pressed && styles.menuButtonPressed]}>
                <Text style={styles.menuButtonText}>≡</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.header}>
            <Text style={styles.title}>שלום, ברוכים הבאים</Text>
            <Text style={styles.subtitle}>
              זה המקום לנהל את הבית ביום־יום: תקציב, מסמכים, קניות, משימות, תשלומים, לוח משפחתי ואנשי קשר חשובים.
            </Text>
            <Text style={styles.heroMeta}>
              {`${householdMembers.length} בני בית מוגדרים · משתמש ראשי: ${primaryMember?.name || 'אני'}`}
            </Text>
          </View>
        </View>

        <View style={styles.actionsRailSection}>
          <View style={styles.sectionHeader}>
            <Pressable onPress={() => onNavigate('menu')} style={({ pressed }) => [styles.sectionLink, pressed && styles.sectionLinkPressed]}>
              <Text style={styles.sectionLinkText}>לכל המודולים</Text>
            </Pressable>
            <View style={styles.actionsTitleWrap}>
              <Text style={styles.sectionTitle}>פעולות מהירות</Text>
              <Text style={styles.actionsSectionText}>שורת גישה מהירה שנשארת קרובה ליד ומובילה ישר לדברים שעושים הכי הרבה.</Text>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.actionsRail}>
            {[...visibleQuickActions].reverse().map((action) => (
              <QuickActionButton
                key={action.key}
                label={action.label}
                icon={action.icon}
                tint={action.tint}
                carousel
                onPress={() => onNavigate(action.key)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.nearTodayCard}>
          <View style={styles.nearTodayHeader}>
            <Pressable onPress={() => onNavigate('settings')} style={({ pressed }) => [styles.nearTodayPill, pressed && styles.sectionLinkPressed]}>
              <Text style={styles.nearTodayPillText}>התאמת דשבורד</Text>
            </Pressable>
            <View style={styles.actionsTitleWrap}>
              <Text style={styles.sectionTitle}>מה קרוב היום</Text>
              <Text style={styles.actionsSectionText}>מבט אחד על מה שדורש תשומת לב עכשיו בבית.</Text>
            </View>
          </View>

          <View style={styles.nearTodayGrid}>
            <Pressable onPress={() => onNavigate('tasks')} style={({ pressed }) => [styles.nearTodayTile, pressed && styles.dashboardCardPressed]}>
              <Text style={styles.nearTodayLabel}>משימות</Text>
              <Text style={styles.nearTodayValue}>{todayTasks.length || openTasks.length}</Text>
              <Text style={styles.nearTodayText}>
                {todayTasks.length > 0 ? `להיום: ${todayTasks[0].title}` : openTasks[0] ? `הבאה בתור: ${openTasks[0].title}` : 'אין משימות פתוחות כרגע'}
              </Text>
            </Pressable>

            <Pressable onPress={() => onNavigate('calendar')} style={({ pressed }) => [styles.nearTodayTile, pressed && styles.dashboardCardPressed]}>
              <Text style={styles.nearTodayLabel}>לוח משפחתי</Text>
              <Text style={styles.nearTodayValue}>{familyEvents.length}</Text>
              <Text style={styles.nearTodayText}>
                {upcomingEvent ? `${formatShortDate(upcomingEvent.date)} · ${upcomingEvent.title}` : 'עדיין אין אירועים קרובים'}
              </Text>
            </Pressable>

            <Pressable onPress={() => onNavigate('documents')} style={({ pressed }) => [styles.nearTodayTile, styles.nearTodayWideTile, pressed && styles.dashboardCardPressed]}>
              <Text style={styles.nearTodayLabel}>מסמכי בית</Text>
              <Text style={styles.nearTodayValue}>{houseDocuments.length}</Text>
              <Text style={styles.nearTodayText}>
                {urgentDocument ? `חשוב בקרוב: ${urgentDocument.title}` : 'אין כרגע מסמכים עם תאריך קרוב'}
              </Text>
            </Pressable>
          </View>
        </View>

        <SummaryCard
          title="כמה נשאר בתקציב"
          amount={formatCurrency(budgetRemaining)}
          description="מתוך מסגרת ההוצאות של החודש"
          secondaryLabel="תקציב חודשי"
          secondaryValue={formatCurrency(monthlyBudget)}
          tertiaryLabel="הוצאות שנרשמו"
          tertiaryValue={formatCurrency(totalExpenses)}
          onEditBudget={() => onNavigate('settings')}
        />

        <View style={styles.householdSnapshotCard}>
          <Text style={styles.snapshotTitle}>תמונת מצב לבית</Text>
          <View style={styles.snapshotGrid}>
            <View style={styles.snapshotItem}>
              <Text style={styles.snapshotLabel}>הכנסות החודש</Text>
              <Text style={[styles.snapshotValue, styles.snapshotIncome]}>{formatCurrency(totalIncomes)}</Text>
            </View>
            <View style={styles.snapshotItem}>
              <Text style={styles.snapshotLabel}>הוצאות החודש</Text>
              <Text style={[styles.snapshotValue, styles.snapshotExpense]}>{formatCurrency(totalExpenses)}</Text>
            </View>
            <View style={[styles.snapshotItem, styles.snapshotWide]}>
              <Text style={styles.snapshotLabel}>מה נשאר לתכנון</Text>
              <Text style={[styles.snapshotValue, styles.snapshotPlanning]}>{formatCurrency(totalIncomes - totalExpenses)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.dashboardSection}>
          <Text style={styles.sectionTitle}>מרכז הבית</Text>
          <View style={styles.dashboardGrid}>
            {visibleCenterCards.map((card) => (
              <Pressable key={card.key} onPress={() => onNavigate(card.key)} style={({ pressed }) => [styles.dashboardCard, pressed && styles.dashboardCardPressed]}>
                <View style={styles.dashboardTopRow}>
                  <View style={[styles.dashboardAccent, { backgroundColor: `${card.accent}18` }]}>
                    <Text style={[styles.dashboardAccentText, { color: card.accent }]}>{card.primaryValue}</Text>
                  </View>
                  <Text style={styles.dashboardTitle}>{card.title}</Text>
                </View>
                <Text style={styles.dashboardLabel}>{card.primaryLabel}</Text>
                <Text style={styles.dashboardText}>{card.secondaryText}</Text>
                <Text style={[styles.dashboardLink, { color: card.accent }]}>{card.actionText}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.connectionsCard}>
          <Text style={styles.connectionsTitle}>הבית בהישג יד</Text>

          <View style={styles.connectionsGrid}>
            <Pressable onPress={() => onNavigate('providers')} style={({ pressed }) => [styles.connectionTile, pressed && styles.dashboardCardPressed]}>
              <Text style={styles.connectionLabel}>ספק מוביל</Text>
              <Text style={styles.connectionValue}>{favoriteProvider ? favoriteProvider.name : 'עדיין אין'}</Text>
              <Text style={styles.connectionText}>{favoriteProvider ? `${favoriteProvider.type} · ${favoriteProvider.phone}` : 'אפשר לסמן ספק מועדף מתוך רשימת הספקים'}</Text>
            </Pressable>

            <Pressable onPress={() => onNavigate('contacts')} style={({ pressed }) => [styles.connectionTile, pressed && styles.dashboardCardPressed]}>
              <Text style={styles.connectionLabel}>איש קשר זמין</Text>
              <Text style={styles.connectionValue}>{primaryEmergencyContact ? primaryEmergencyContact.name : 'עדיין אין'}</Text>
              <Text style={styles.connectionText}>{primaryEmergencyContact ? `${primaryEmergencyContact.role} · ${primaryEmergencyContact.phone}` : 'אפשר לשמור כאן שכנים, רופאים ומשפחה'}</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>הוצאות אחרונות</Text>
          <View style={styles.recentCard}>
            {latestExpenses.length === 0 ? (
              <Text style={styles.emptyStateText}>עדיין לא נשמרו הוצאות. לחץ על הוספת הוצאה כדי להתחיל.</Text>
            ) : (
              latestExpenses.map((expense, index) => (
                <View key={expense.id} style={[styles.row, index === latestExpenses.length - 1 && styles.rowLast]}>
                  <Pressable onPress={() => onEditExpense(expense)} style={({ pressed }) => [styles.inlineEditButton, pressed && styles.sectionLinkPressed]}>
                    <Text style={styles.inlineEditButtonText}>עריכה</Text>
                  </Pressable>
                  <View style={styles.textWrap}>
                    <Text style={styles.rowTitle}>{expense.description}</Text>
                    <Text style={styles.rowMeta}>{expense.hasReceipt ? `${expense.category} · יש קבלה` : expense.category}</Text>
                  </View>
                  <Text style={styles.expenseAmount}>{formatCurrency(expense.amount)}</Text>
                </View>
              ))
            )}
          </View>
        </View>

        <View style={styles.highlights}>
          <View style={styles.highlightChip}>
            <Text style={styles.highlightTitle}>הבית מתחבר יחד</Text>
            <Text style={styles.highlightText}>
              המשימות, התשלומים, הלוח, המסמכים, הספקים ואנשי הקשר כבר מחוברים עכשיו תחת אותו דשבורד.
            </Text>
          </View>
          <View style={styles.highlightChip}>
            <Text style={styles.highlightTitle}>מה חסר רגע לפני שיוצאים?</Text>
            <Text style={styles.highlightText}>
              {pendingShoppingItems.length > 0 ? `${pendingShoppingItems.length} פריטים עדיין מחכים לקנייה.` : 'רשימת הקניות נקייה כרגע.'}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  backgroundOrbTop: { position: 'absolute', top: -90, left: -40, width: 240, height: 240, borderRadius: 120, backgroundColor: colors.backgroundWarm },
  backgroundOrbBottom: { position: 'absolute', right: -70, bottom: 120, width: 220, height: 220, borderRadius: 110, backgroundColor: colors.backgroundAccent, opacity: 0.6 },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxxl },
  heroCard: { backgroundColor: colors.hero, borderRadius: radius.hero, padding: spacing.xl, borderWidth: 1, borderColor: colors.borderSoft, marginBottom: spacing.lg },
  heroTopRow: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', marginBottom: spacing.lg },
  heroBadgeGroup: { flexDirection: 'row', alignItems: 'center', columnGap: spacing.sm },
  menuButton: { width: 38, height: 38, backgroundColor: colors.heroBadge, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  menuButtonPressed: { opacity: 0.82 },
  menuButtonText: { color: colors.clay, fontSize: 18, fontWeight: '800', lineHeight: 20 },
  heroBadge: { backgroundColor: colors.heroBadge, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  heroBadgeText: { color: colors.terracotta, fontSize: 12, fontWeight: '700', textAlign: 'right' },
  header: { alignItems: 'flex-end' },
  title: { fontSize: 34, fontWeight: '800', color: colors.textPrimary, textAlign: 'right' },
  subtitle: { marginTop: spacing.sm, fontSize: 16, lineHeight: 24, color: colors.textSecondary, textAlign: 'right' },
  heroMeta: { marginTop: spacing.md, fontSize: 13, fontWeight: '600', color: colors.textMuted, textAlign: 'right' },
  actionsRailSection: { marginBottom: spacing.lg },
  actionsTitleWrap: { flex: 1, alignItems: 'flex-end', marginLeft: spacing.md },
  actionsSectionText: { marginTop: spacing.xs, color: colors.textMuted, fontSize: 13, lineHeight: 19, textAlign: 'right' },
  actionsRail: { paddingLeft: spacing.xs, paddingRight: spacing.xs, flexDirection: 'row-reverse' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.lg },
  sectionLink: { backgroundColor: colors.heroBadge, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  sectionLinkPressed: { opacity: 0.82 },
  sectionLinkText: { color: colors.clay, fontSize: 12, fontWeight: '700' },
  sectionTitle: { fontSize: 24, fontWeight: '700', color: colors.textPrimary, textAlign: 'right' },
  nearTodayCard: { marginBottom: spacing.lg, backgroundColor: colors.card, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.lg },
  nearTodayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.md },
  nearTodayPill: { backgroundColor: colors.heroBadge, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  nearTodayPillText: { color: colors.clay, fontSize: 12, fontWeight: '700' },
  nearTodayGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.md },
  nearTodayTile: { width: '48%', backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.md, alignItems: 'flex-end' },
  nearTodayWideTile: { width: '100%' },
  nearTodayLabel: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'right' },
  nearTodayValue: { marginTop: spacing.sm, color: colors.textPrimary, fontSize: 22, fontWeight: '800', textAlign: 'right' },
  nearTodayText: { marginTop: spacing.xs, color: colors.textSecondary, fontSize: 13, lineHeight: 20, textAlign: 'right' },
  householdSnapshotCard: { marginTop: spacing.lg, backgroundColor: colors.card, borderRadius: radius.xl, padding: spacing.lg, borderWidth: 1, borderColor: colors.borderSoft },
  snapshotTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: '700', textAlign: 'right', marginBottom: spacing.md },
  snapshotGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.md },
  snapshotItem: { width: '48%', backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.md, alignItems: 'flex-end' },
  snapshotWide: { width: '100%' },
  snapshotLabel: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', textAlign: 'right' },
  snapshotValue: { marginTop: spacing.sm, fontSize: 20, fontWeight: '800', textAlign: 'right' },
  snapshotIncome: { color: colors.goldDeep },
  snapshotExpense: { color: colors.terracotta },
  snapshotPlanning: { color: colors.clay },
  dashboardSection: { marginTop: spacing.xl },
  dashboardGrid: { rowGap: spacing.md },
  dashboardCard: { backgroundColor: colors.card, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.lg },
  dashboardCardPressed: { opacity: 0.9 },
  dashboardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dashboardAccent: { minWidth: 62, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, alignItems: 'center' },
  dashboardAccentText: { fontSize: 18, fontWeight: '800' },
  dashboardTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: '700', textAlign: 'right' },
  dashboardLabel: { marginTop: spacing.md, color: colors.textSecondary, fontSize: 13, fontWeight: '600', textAlign: 'right' },
  dashboardText: { marginTop: spacing.xs, color: colors.textPrimary, fontSize: 15, lineHeight: 22, textAlign: 'right' },
  dashboardLink: { marginTop: spacing.md, fontSize: 13, fontWeight: '700', textAlign: 'right' },
  connectionsCard: { marginTop: spacing.lg, backgroundColor: '#FFF8F2', borderRadius: radius.xl, padding: spacing.lg, borderWidth: 1, borderColor: '#ECD9CB' },
  connectionsTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: '700', textAlign: 'right', marginBottom: spacing.md },
  connectionsGrid: { flexDirection: 'row', justifyContent: 'space-between', columnGap: spacing.md },
  connectionTile: { flex: 1, backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.md, alignItems: 'flex-end' },
  connectionLabel: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', textAlign: 'right' },
  connectionValue: { marginTop: spacing.sm, color: colors.textPrimary, fontSize: 18, fontWeight: '800', textAlign: 'right' },
  connectionText: { marginTop: spacing.xs, color: colors.textSecondary, fontSize: 13, lineHeight: 19, textAlign: 'right' },
  recentSection: { marginTop: spacing.xl },
  recentCard: { backgroundColor: colors.card, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.lg },
  emptyStateText: { color: colors.textMuted, fontSize: 14, lineHeight: 22, textAlign: 'right' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  rowLast: { borderBottomWidth: 0 },
  textWrap: { flex: 1, alignItems: 'flex-end', marginLeft: spacing.md },
  rowTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '700', textAlign: 'right' },
  rowMeta: { color: colors.textSecondary, fontSize: 13, marginTop: spacing.xs, textAlign: 'right' },
  inlineEditButton: { backgroundColor: colors.heroBadge, borderRadius: 999, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, marginRight: spacing.sm },
  inlineEditButtonText: { color: colors.clay, fontSize: 12, fontWeight: '700' },
  expenseAmount: { color: colors.terracotta, fontSize: 15, fontWeight: '800', textAlign: 'left' },
  highlights: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.lg, columnGap: spacing.md },
  highlightChip: { flex: 1, backgroundColor: colors.cardMuted, borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.borderSoft },
  highlightTitle: { color: colors.textPrimary, fontSize: 14, fontWeight: '700', textAlign: 'right' },
  highlightText: { marginTop: spacing.xs, color: colors.textSecondary, fontSize: 13, lineHeight: 18, textAlign: 'right' },
});
