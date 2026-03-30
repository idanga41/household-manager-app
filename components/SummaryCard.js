import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadows, spacing } from '../theme';

export default function SummaryCard({ title, amount }) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{title}</Text>
      <Text style={styles.amount}>{amount}</Text>
      <Text style={styles.caption}>
        {'\u05d9\u05ea\u05e2\u05d3\u05db\u05df \u05d0\u05d5\u05d8\u05d5\u05de\u05d8\u05d9\u05ea \u05dc\u05e4\u05d9 \u05d4\u05d4\u05d5\u05e6\u05d0\u05d5\u05ea \u05d5\u05d4\u05d4\u05db\u05e0\u05e1\u05d5\u05ea \u05e9\u05dc\u05da'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.xl,
    ...shadows.card,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textSecondary,
    textAlign: 'right',
  },
  amount: {
    marginTop: spacing.lg,
    fontSize: 40,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'right',
  },
  caption: {
    marginTop: spacing.md,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
    textAlign: 'right',
  },
});
