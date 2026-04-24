import { useRef, useState } from 'react';
import {
  Alert,
  InputAccessoryView,
  Keyboard,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { colors, radius, shadows, spacing } from '../theme';

const fallbackIncomeSources = ['משכורת', 'עסק', 'החזר', 'מתנה', 'אחר'];
const amountAccessoryId = 'incomeAmountAccessory';

export default function IncomeScreen({ onBack, onSave, incomeSources = fallbackIncomeSources }) {
  const availableSources = incomeSources.length > 0 ? incomeSources : fallbackIncomeSources;
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedSource, setSelectedSource] = useState(availableSources[0]);
  const descriptionRef = useRef(null);

  function dismissKeyboard() {
    Keyboard.dismiss();
  }

  function handleSave() {
    dismissKeyboard();

    const numericAmount = Number(amount.replace(',', '.'));

    if (!numericAmount || numericAmount <= 0) {
      Alert.alert('חסר סכום', 'כדי לשמור הכנסה צריך להזין סכום חיובי.');
      return;
    }

    onSave({
      id: String(Date.now()),
      amount: numericAmount,
      description: description.trim() || 'הכנסה חדשה',
      source: selectedSource,
      createdAt: new Date().toISOString(),
    });
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.backgroundOrbTop} />
      <View style={styles.backgroundOrbBottom} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Pressable onPress={onBack} style={({ pressed }) => [styles.backButton, pressed && styles.backPressed]}>
          <Text style={styles.backButtonText}>→ חזרה</Text>
        </Pressable>

        <View style={styles.heroCard}>
          <Text style={styles.eyebrow}>הכנסות</Text>
          <Text style={styles.title}>הכנסה חדשה</Text>
          <Text style={styles.subtitle}>כאן מזינים כל הכנסה חדשה כדי שתמונת המצב תהיה אמיתית.</Text>
        </View>

        <Pressable onPress={dismissKeyboard} style={styles.formCard}>
          <Text style={styles.fieldLabel}>סכום</Text>
          <TextInput
            keyboardType="numeric"
            placeholder="₪ 0"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={amount}
            onChangeText={setAmount}
            inputAccessoryViewID={Platform.OS === 'ios' ? amountAccessoryId : undefined}
            returnKeyType="done"
            onSubmitEditing={() => descriptionRef.current?.focus()}
          />

          <Text style={styles.fieldLabel}>תיאור</Text>
          <TextInput
            ref={descriptionRef}
            placeholder="למשל: משכורת חודשית"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={description}
            onChangeText={setDescription}
            returnKeyType="done"
            onSubmitEditing={dismissKeyboard}
          />

          <Text style={styles.fieldLabel}>מקור הכנסה</Text>
          <View style={styles.categoriesWrap}>
            {availableSources.map((source) => {
              const isSelected = selectedSource === source;

              return (
                <Pressable
                  key={source}
                  onPress={() => {
                    dismissKeyboard();
                    setSelectedSource(source);
                  }}
                  style={({ pressed }) => [styles.categoryChip, isSelected && styles.categoryChipSelected, pressed && styles.categoryChipPressed]}
                >
                  <Text style={[styles.categoryChipText, isSelected && styles.categoryChipTextSelected]}>{source}</Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable onPress={handleSave} style={({ pressed }) => [styles.saveButton, pressed && styles.savePressed]}>
            <Text style={styles.saveButtonText}>שמירת הכנסה</Text>
          </Pressable>
        </Pressable>
      </ScrollView>

      {Platform.OS === 'ios' && (
        <InputAccessoryView nativeID={amountAccessoryId}>
          <View style={styles.accessoryBar}>
            <Pressable onPress={dismissKeyboard} style={styles.accessoryButton}>
              <Text style={styles.accessoryButtonText}>סיום</Text>
            </Pressable>
          </View>
        </InputAccessoryView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  backgroundOrbTop: { position: 'absolute', top: -80, right: -40, width: 220, height: 220, borderRadius: 110, backgroundColor: colors.backgroundWarm },
  backgroundOrbBottom: { position: 'absolute', left: -70, bottom: 60, width: 220, height: 220, borderRadius: 110, backgroundColor: colors.backgroundAccent, opacity: 0.65 },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxxl },
  backButton: { alignSelf: 'flex-end', backgroundColor: colors.heroBadge, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, marginBottom: spacing.lg },
  backPressed: { opacity: 0.82 },
  backButtonText: { color: colors.goldDeep, fontSize: 14, fontWeight: '700', textAlign: 'right' },
  heroCard: { backgroundColor: colors.hero, borderRadius: radius.hero, padding: spacing.xl, borderWidth: 1, borderColor: colors.borderSoft, marginBottom: spacing.lg },
  eyebrow: { fontSize: 13, fontWeight: '700', color: colors.goldDeep, textAlign: 'right' },
  title: { marginTop: spacing.sm, fontSize: 32, fontWeight: '800', color: colors.textPrimary, textAlign: 'right' },
  subtitle: { marginTop: spacing.sm, fontSize: 15, lineHeight: 23, color: colors.textSecondary, textAlign: 'right' },
  formCard: { backgroundColor: colors.card, borderRadius: radius.hero, padding: spacing.xl, borderWidth: 1, borderColor: colors.borderSoft, ...shadows.card },
  fieldLabel: { marginBottom: spacing.sm, fontSize: 16, fontWeight: '700', color: colors.textPrimary, textAlign: 'right' },
  input: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: 18, color: colors.textPrimary, marginBottom: spacing.lg },
  categoriesWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: spacing.sm, marginBottom: spacing.xl },
  categoryChip: { backgroundColor: colors.cardMuted, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1, borderColor: colors.borderSoft },
  categoryChipSelected: { backgroundColor: colors.goldDeep, borderColor: colors.goldDeep },
  categoryChipPressed: { opacity: 0.85 },
  categoryChipText: { color: colors.textSecondary, fontSize: 14, fontWeight: '600', textAlign: 'right' },
  categoryChipTextSelected: { color: colors.card },
  saveButton: { backgroundColor: colors.goldDeep, borderRadius: radius.lg, paddingVertical: spacing.md, alignItems: 'center', justifyContent: 'center' },
  savePressed: { opacity: 0.88 },
  saveButtonText: { color: colors.card, fontSize: 17, fontWeight: '800' },
  accessoryBar: { backgroundColor: '#F8EFE4', borderTopWidth: 1, borderTopColor: colors.borderSoft, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, alignItems: 'flex-start' },
  accessoryButton: { backgroundColor: colors.goldDeep, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  accessoryButtonText: { color: colors.card, fontSize: 14, fontWeight: '700' },
});
