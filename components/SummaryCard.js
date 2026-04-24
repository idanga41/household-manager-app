import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadows, spacing } from '../theme';

export default function SummaryCard({
  title,
  amount,
  description,
  secondaryLabel,
  secondaryValue,
  tertiaryLabel,
  tertiaryValue,
  onEditBudget,
}) {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Pressable onPress={onEditBudget} style={({ pressed }) => [styles.statusPill, pressed && styles.pressed]}>
          <Text style={styles.statusPillText}>{'\u05e2\u05e8\u05d9\u05db\u05ea \u05ea\u05e7\u05e6\u05d9\u05d1'}</Text>
        </Pressable>
        <Text style={styles.label}>{title}</Text>
      </View>

      <Text style={styles.amount}>{amount}</Text>
      <Text style={styles.description}>{description}</Text>

      <View style={styles.metricsWrap}>
        <View style={styles.metricRow}>
          <View style={[styles.secondaryBadge, styles.incomeBadge]}>
            <Text style={styles.secondaryValue}>{secondaryValue}</Text>
          </View>
          <Text style={styles.secondaryLabel}>{secondaryLabel}</Text>
        </View>

        <View style={styles.metricRow}>
          <View style={[styles.secondaryBadge, styles.expenseBadge]}>
            <Text style={styles.secondaryValue}>{tertiaryValue}</Text>
          </View>
          <Text style={styles.secondaryLabel}>{tertiaryLabel}</Text>
        </View>
      </View>

      <Text style={styles.caption}>
        {'\u05db\u05d0\u05df \u05e8\u05d5\u05d0\u05d9\u05dd \u05db\u05de\u05d4 \u05e0\u05e9\u05d0\u05e8 \u05dc\u05da \u05dc\u05d4\u05d5\u05e6\u05d9\u05d0 \u05de\u05ea\u05d5\u05da \u05de\u05e1\u05d2\u05e8\u05ea \u05d4\u05ea\u05e7\u05e6\u05d9\u05d1.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF9F4',
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: '#F0D8C7',
    ...shadows.card,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusPill: {
    backgroundColor: '#F6E5D4',
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  pressed: {
    opacity: 0.82,
  },
  statusPillText: {
    color: colors.terracotta,
    fontSize: 12,
    fontWeight: '700',
  },
  label: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.terracotta,
    textAlign: 'right',
  },
  amount: {
    marginTop: spacing.lg,
    fontSize: 48,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'right',
  },
  description: {
    marginTop: spacing.xs,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: 'right',
  },
  metricsWrap: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  secondaryLabel: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
  },
  secondaryBadge: {
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  incomeBadge: {
    backgroundColor: '#F4E8C8',
  },
  expenseBadge: {
    backgroundColor: '#F6E5D4',
  },
  secondaryValue: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  caption: {
    marginTop: spacing.md,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
    textAlign: 'right',
  },
});
