import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadows, spacing } from '../theme';

function formatCurrency(amount) {
  return new Intl.NumberFormat('he-IL', {
    style: 'currency',
    currency: 'ILS',
    maximumFractionDigits: 0,
  }).format(amount);
}

function buildCategorySummary(expenses) {
  const totals = expenses.reduce((accumulator, expense) => {
    accumulator[expense.category] = (accumulator[expense.category] || 0) + expense.amount;
    return accumulator;
  }, {});

  return Object.entries(totals)
    .map(([category, amount]) => ({ category, amount }))
    .sort((left, right) => right.amount - left.amount)
    .slice(0, 4);
}

export default function ReportsScreen({ expenses, incomes, payments, monthlyBudget, onBack }) {
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalIncomes = incomes.reduce((sum, income) => sum + income.amount, 0);
  const openPayments = payments.filter((payment) => !payment.paid);
  const recurringPayments = payments.filter((payment) => payment.type === 'recurring');
  const recurringPaymentsAmount = recurringPayments.reduce((sum, payment) => sum + payment.amount, 0);
  const openPaymentsAmount = openPayments.reduce((sum, payment) => sum + payment.amount, 0);
  const budgetRemaining = monthlyBudget - totalExpenses;
  const expensesWithReceipts = expenses.filter((expense) => expense.hasReceipt || expense.receiptLink).length;
  const categorySummary = buildCategorySummary(expenses);
  const topCategory = categorySummary[0];
  const budgetUsage = monthlyBudget > 0 ? Math.round((totalExpenses / monthlyBudget) * 100) : 0;
  const paymentsPreview = openPayments.slice(0, 5);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.backgroundOrbTop} />
      <View style={styles.backgroundOrbBottom} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Pressable onPress={onBack} style={({ pressed }) => [styles.backButton, pressed && styles.backPressed]}>
          <Text style={styles.backButtonText}>→ חזרה</Text>
        </Pressable>

        <View style={styles.heroCard}>
          <Text style={styles.eyebrow}>דוחות לבית</Text>
          <Text style={styles.title}>תמונת מצב חודשית</Text>
          <Text style={styles.subtitle}>דוח מרוכז שמראה איפה עומד משק הבית כרגע, עם תקציב, הוצאות ותשלומים במקום אחד.</Text>
        </View>

        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>תקציב נותר</Text>
            <Text style={styles.metricValue}>{formatCurrency(budgetRemaining)}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>ניצול תקציב</Text>
            <Text style={styles.metricValue}>{`${budgetUsage}%`}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>הכנסות החודש</Text>
            <Text style={[styles.metricValue, styles.incomeValue]}>{formatCurrency(totalIncomes)}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>הוצאות החודש</Text>
            <Text style={[styles.metricValue, styles.expenseValue]}>{formatCurrency(totalExpenses)}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>תשלומים קבועים</Text>
            <Text style={[styles.metricValue, styles.expenseValue]}>{formatCurrency(recurringPaymentsAmount)}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>תשלומים פתוחים</Text>
            <Text style={[styles.metricValue, styles.expenseValue]}>{formatCurrency(openPaymentsAmount)}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>הוצאות עם קבלה</Text>
            <Text style={[styles.metricValue, styles.receiptValue]}>{expensesWithReceipts}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>תמונת תשלומים</Text>
          <Text style={styles.bigInsight}>{`${recurringPayments.length} קבועים · ${openPayments.length} פתוחים`}</Text>
          <Text style={styles.cardNote}>כך רואים במקום אחד גם את מה שחוזר כל חודש וגם את מה שמחכה לתשלום בקרוב.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>מבט מהיר לבית</Text>
          <Text style={styles.bigInsight}>{budgetRemaining >= 0 ? 'החודש נשאר בתוך המסגרת' : 'החודש חורג מהמסגרת'}</Text>
          <Text style={styles.cardNote}>
            {budgetRemaining >= 0
              ? `נשארו עוד ${formatCurrency(budgetRemaining)} מתוך התקציב החודשי.`
              : `יש חריגה של ${formatCurrency(Math.abs(budgetRemaining))} ביחס לתקציב.`}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>הקטגוריה הבולטת</Text>
          <Text style={styles.bigInsight}>
            {topCategory ? `${topCategory.category} - ${formatCurrency(topCategory.amount)}` : 'עדיין אין נתונים'}
          </Text>
          <Text style={styles.cardNote}>כדאי לעקוב אחרי הקטגוריות ששואבות את מירב התקציב.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>תשלומים קרובים</Text>
          {paymentsPreview.length === 0 ? (
            <Text style={styles.emptyText}>עדיין לא הוגדרו תשלומים.</Text>
          ) : (
            paymentsPreview.map((payment, index) => (
              <View key={payment.id} style={[styles.paymentRow, index === paymentsPreview.length - 1 && styles.rowLast]}>
                <Text style={styles.paymentAmount}>{formatCurrency(payment.amount)}</Text>
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>{payment.title}</Text>
                  <Text style={styles.rowMeta}>{`${payment.category} · ${payment.type === 'recurring' ? 'קבוע' : payment.dueDate}`}</Text>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>הוצאות לפי קטגוריה</Text>
          {categorySummary.length === 0 ? (
            <Text style={styles.emptyText}>עדיין לא נרשמו הוצאות.</Text>
          ) : (
            categorySummary.map((item, index) => (
              <View key={item.category} style={[styles.row, index === categorySummary.length - 1 && styles.rowLast]}>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${Math.max(12, Math.round((item.amount / (topCategory?.amount || item.amount)) * 100))}%`,
                      },
                    ]}
                  />
                </View>
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>{item.category}</Text>
                  <Text style={styles.rowMeta}>{formatCurrency(item.amount)}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backgroundOrbTop: {
    position: 'absolute',
    top: -80,
    left: -50,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.backgroundWarm,
  },
  backgroundOrbBottom: {
    position: 'absolute',
    right: -60,
    bottom: 40,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.backgroundAccent,
    opacity: 0.7,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  backButton: {
    alignSelf: 'flex-end',
    backgroundColor: colors.heroBadge,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.lg,
  },
  backPressed: {
    opacity: 0.82,
  },
  backButtonText: {
    color: colors.sage,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'right',
  },
  heroCard: {
    backgroundColor: colors.hero,
    borderRadius: radius.hero,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    marginBottom: spacing.lg,
  },
  eyebrow: {
    color: colors.sage,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
  },
  title: {
    marginTop: spacing.sm,
    color: colors.textPrimary,
    fontSize: 30,
    fontWeight: '800',
    textAlign: 'right',
  },
  subtitle: {
    marginTop: spacing.sm,
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'right',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.md,
    marginBottom: spacing.lg,
  },
  metricCard: {
    width: '48%',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    padding: spacing.md,
    ...shadows.soft,
  },
  metricLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'right',
  },
  metricValue: {
    marginTop: spacing.sm,
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'right',
  },
  incomeValue: {
    color: colors.goldDeep,
  },
  expenseValue: {
    color: colors.terracotta,
  },
  receiptValue: {
    color: colors.clay,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.soft,
  },
  cardTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'right',
  },
  bigInsight: {
    marginTop: spacing.md,
    color: colors.sage,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'right',
  },
  cardNote: {
    marginTop: spacing.sm,
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'right',
  },
  emptyText: {
    marginTop: spacing.md,
    color: colors.textMuted,
    fontSize: 14,
    textAlign: 'right',
  },
  paymentRow: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing.md,
  },
  paymentAmount: {
    color: colors.terracotta,
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'left',
  },
  row: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing.md,
  },
  rowLast: {},
  rowText: {
    width: 130,
    alignItems: 'flex-end',
  },
  rowTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'right',
  },
  rowMeta: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: 12,
    textAlign: 'right',
  },
  barTrack: {
    flex: 1,
    height: 12,
    backgroundColor: '#EFE4D8',
    borderRadius: 999,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: colors.sage,
    borderRadius: 999,
  },
});

