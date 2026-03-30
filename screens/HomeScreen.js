import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import SummaryCard from '../components/SummaryCard';
import QuickActionButton from '../components/QuickActionButton';
import { colors, spacing } from '../theme';

const actions = [
  { label: '\u05d4\u05d5\u05e1\u05e4\u05ea \u05d4\u05d5\u05e6\u05d0\u05d4', icon: '+' },
  { label: '\u05d4\u05db\u05e0\u05e1\u05d4 \u05d7\u05d3\u05e9\u05d4', icon: '\u20aa' },
  { label: '\u05d3\u05d5\u05d7\u05d5\u05ea', icon: '\u2261' },
  { label: '\u05d4\u05d2\u05d3\u05e8\u05d5\u05ea', icon: '\u2318' },
];

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>{'\u05e9\u05dc\u05d5\u05dd, \u05d1\u05e8\u05d5\u05db\u05d9\u05dd \u05d4\u05d1\u05d0\u05d9\u05dd'}</Text>
          <Text style={styles.subtitle}>
            {'\u05e0\u05d9\u05d4\u05d5\u05dc \u05d1\u05d9\u05ea \u05d7\u05db\u05dd, \u05e4\u05e9\u05d5\u05d8 \u05d5\u05d1\u05e8\u05d5\u05e8 \u05dc\u05db\u05dc \u05d4\u05d7\u05d5\u05d3\u05e9'}
          </Text>
        </View>

        <SummaryCard
          title={'\u05db\u05de\u05d4 \u05e0\u05e9\u05d0\u05e8 \u05dc\u05d9 \u05d4\u05d7\u05d5\u05d3\u05e9'}
          amount={'\u20aa 0,000'}
        />

        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>{'\u05e4\u05e2\u05d5\u05dc\u05d5\u05ea \u05de\u05d4\u05d9\u05e8\u05d5\u05ea'}</Text>
          <View style={styles.actionsGrid}>
            {actions.map((action) => (
              <QuickActionButton key={action.label} label={action.label} icon={action.icon} />
            ))}
          </View>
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
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  header: {
    marginBottom: spacing.xl,
    alignItems: 'flex-end',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'right',
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
    textAlign: 'right',
  },
  actionsSection: {
    marginTop: spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'right',
    marginBottom: spacing.md,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.md,
  },
});
