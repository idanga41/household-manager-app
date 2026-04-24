import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadows, spacing } from '../theme';

const modules = [
  {
    key: 'reports',
    eyebrow: 'פיננסים',
    title: 'דוחות ותקציב',
    description: 'תמונת מצב לתקציב, דוחות חודשיים וניהול המסגרת של הבית.',
    tint: colors.sage,
    icon: '≡',
  },
  {
    key: 'shopping',
    eyebrow: 'בית',
    title: 'רשימת קניות',
    description: 'מקום מרוכז לקניות של הבית, סופר והשלמות בדרך.',
    tint: colors.terracotta,
    icon: '◌',
  },
  {
    key: 'tasks',
    eyebrow: 'שגרה',
    title: 'משימות בית',
    description: 'סידורים, ניקיונות וחלוקת אחריות בין בני הבית.',
    tint: colors.goldDeep,
    icon: '✓',
  },
  {
    key: 'payments',
    eyebrow: 'תזכורות',
    title: 'תשלומים לבית',
    description: 'כאן מרכזים גם תשלומים קבועים וגם תשלומים קרובים, בלי כפילות מבלבלת.',
    tint: colors.sage,
    icon: '₪',
  },
  {
    key: 'providers',
    eyebrow: 'ספקים',
    title: 'ספקי שירות',
    description: 'אינסטלטור, גז, אינטרנט, ועד בית וכל מי שצריך לשמור לו מספר זמין.',
    tint: colors.terracotta,
    icon: '☎',
  },
  {
    key: 'documents',
    eyebrow: 'מסמכים',
    title: 'מסמכי בית',
    description: 'חוזים, ביטוחים, אחריות, קישורים למסמכים וכל מה שלא רוצים לחפש ברגע האחרון.',
    tint: colors.goldDeep,
    icon: '⌂',
  },
  {
    key: 'calendar',
    eyebrow: 'משפחה',
    title: 'לוח משפחתי',
    description: 'אירועים, פגישות, סידורים ותאריכים חשובים של הבית במקום אחד.',
    tint: colors.sage,
    icon: '◷',
  },
  {
    key: 'contacts',
    eyebrow: 'זמינות',
    title: 'אנשי קשר/חירום',
    description: 'רופאים, שכנים, בני משפחה ומספרים חשובים שצריך לשמור נגישים.',
    tint: colors.clay,
    icon: '✆',
  },
  {
    key: 'settings',
    eyebrow: 'מערכת',
    title: 'הגדרות הבית',
    description: 'שם הבית, תקציב, קטגוריות ותצוגות שנרצה להוסיף בהמשך.',
    tint: colors.clay,
    icon: '⌘',
  },
];

export default function MenuScreen({ onBack, onNavigate }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.backgroundOrbTop} />
      <View style={styles.backgroundOrbBottom} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Pressable onPress={onBack} style={({ pressed }) => [styles.backButton, pressed && styles.backPressed]}>
          <Text style={styles.backButtonText}>→ חזרה</Text>
        </Pressable>

        <View style={styles.heroCard}>
          <Text style={styles.eyebrow}>מרכז הבית</Text>
          <Text style={styles.title}>תפריט המודולים</Text>
          <Text style={styles.subtitle}>
            מכאן נמשיך לגדול בהדרגה: פיננסים, קניות, משימות ותשלומים, בלי להעמיס על מסך הבית.
          </Text>
        </View>

        <View style={styles.grid}>
          {modules.map((module) => (
            <Pressable
              key={module.key}
              onPress={() => onNavigate(module.key)}
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            >
              <View style={[styles.iconWrap, { backgroundColor: `${module.tint}18` }]}>
                <Text style={[styles.icon, { color: module.tint }]}>{module.icon}</Text>
              </View>
              <Text style={[styles.cardEyebrow, { color: module.tint }]}>{module.eyebrow}</Text>
              <Text style={styles.cardTitle}>{module.title}</Text>
              <Text style={styles.cardDescription}>{module.description}</Text>
            </Pressable>
          ))}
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
    top: -60,
    left: -40,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.backgroundWarm,
  },
  backgroundOrbBottom: {
    position: 'absolute',
    right: -70,
    bottom: 60,
    width: 220,
    height: 220,
    borderRadius: 110,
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
    color: colors.clay,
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
    color: colors.clay,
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.md,
  },
  card: {
    width: '48%',
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    ...shadows.soft,
  },
  cardPressed: {
    transform: [{ scale: 0.985 }],
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    alignSelf: 'flex-end',
  },
  icon: {
    fontSize: 22,
    fontWeight: '700',
  },
  cardEyebrow: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
  },
  cardTitle: {
    marginTop: spacing.xs,
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'right',
  },
  cardDescription: {
    marginTop: spacing.sm,
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'right',
  },
});
