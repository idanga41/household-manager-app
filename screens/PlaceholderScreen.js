import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadows, spacing } from '../theme';

const contentByScreen = {
  expense: {
    eyebrow: 'הוצאות',
    title: 'הוספת הוצאה',
    description: 'כאן נבנה בשלב הבא טופס חם ונקי להזנת הוצאה חדשה.',
  },
  income: {
    eyebrow: 'הכנסות',
    title: 'הכנסה חדשה',
    description: 'המסך הזה מוכן לחיבור לטופס הכנסה מסודר עם שדות וקטגוריות.',
  },
  reports: {
    eyebrow: 'תמונת מצב',
    title: 'דוחות',
    description: 'כאן נוכל להציג סיכומים חודשיים, מגמות והרגלי הוצאה.',
  },
  settings: {
    eyebrow: 'התאמה אישית',
    title: 'הגדרות הבית',
    description: 'המקום הזה מכין אותנו להעדפות, קטגוריות והגדרות הבית.',
  },
  shopping: {
    eyebrow: 'בית',
    title: 'רשימת קניות',
    description: 'כאן נבנה רשימת קניות משותפת לבית עם סימון פריטים, קטגוריות וקניות מהירות.',
  },
  tasks: {
    eyebrow: 'שגרה',
    title: 'משימות בית',
    description: 'כאן נוסיף משימות, חלוקת אחריות ותזכורות יומיומיות לבית.',
  },
  payments: {
    eyebrow: 'תשלומים',
    title: 'תשלומים קרובים',
    description: 'כאן נרכז חיובים קרובים ותזכורות כדי להימנע מהפתעות באמצע החודש.',
  },
};

export default function PlaceholderScreen({ screenKey, onBack }) {
  const content = contentByScreen[screenKey] || {
    eyebrow: 'בקרוב',
    title: 'המסך הזה יגיע בהמשך',
    description: 'כאן נמשיך להרחיב את האפליקציה לפי הצרכים של הבית.',
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.backgroundOrbTop} />
      <View style={styles.backgroundOrbBottom} />

      <View style={styles.container}>
        <Pressable onPress={onBack} style={({ pressed }) => [styles.backButton, pressed && styles.backPressed]}>
          <Text style={styles.backButtonText}>→ חזרה</Text>
        </Pressable>

        <View style={styles.card}>
          <Text style={styles.eyebrow}>{content.eyebrow}</Text>
          <Text style={styles.title}>{content.title}</Text>
          <Text style={styles.description}>{content.description}</Text>

          <View style={styles.note}>
            <Text style={styles.noteTitle}>השלב הבא</Text>
            <Text style={styles.noteText}>
              נחבר למסך הזה חוויה אמיתית עם שמירת נתונים, מבנה ברור ומקום טבעי בתוך מערכת ניהול משק הבית.
            </Text>
          </View>
        </View>
      </View>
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
    right: -50,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.backgroundWarm,
  },
  backgroundOrbBottom: {
    position: 'absolute',
    left: -60,
    bottom: 40,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.backgroundAccent,
    opacity: 0.75,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  backButton: {
    alignSelf: 'flex-end',
    backgroundColor: colors.heroBadge,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.xl,
  },
  backPressed: {
    opacity: 0.8,
  },
  backButtonText: {
    color: colors.terracotta,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'right',
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.hero,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    ...shadows.card,
  },
  eyebrow: {
    color: colors.terracotta,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
  },
  title: {
    color: colors.textPrimary,
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'right',
    marginTop: spacing.sm,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 16,
    lineHeight: 26,
    textAlign: 'right',
    marginTop: spacing.md,
  },
  note: {
    marginTop: spacing.xl,
    backgroundColor: colors.cardMuted,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  noteTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'right',
  },
  noteText: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'right',
    marginTop: spacing.sm,
  },
});

