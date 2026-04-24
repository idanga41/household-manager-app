import { useEffect, useRef, useState } from 'react';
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

const amountAccessoryId = 'budgetAmountAccessory';

export default function BudgetScreen({ initialBudget, onBack, onSave }) {
  const [budget, setBudget] = useState(initialBudget ? String(initialBudget) : '');
  const inputRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 200);
    return () => clearTimeout(timer);
  }, []);

  function dismissKeyboard() {
    Keyboard.dismiss();
  }

  function handleSave() {
    dismissKeyboard();

    const numericBudget = Number(budget.replace(',', '.'));

    if (!numericBudget || numericBudget <= 0) {
      Alert.alert(
        '\u05ea\u05e7\u05e6\u05d9\u05d1 \u05d7\u05e1\u05e8',
        '\u05db\u05d3\u05d9 \u05dc\u05e9\u05de\u05d5\u05e8 \u05ea\u05e7\u05e6\u05d9\u05d1 \u05d7\u05d5\u05d3\u05e9\u05d9 \u05e6\u05e8\u05d9\u05da \u05dc\u05d4\u05d6\u05d9\u05df \u05e1\u05db\u05d5\u05dd \u05d7\u05d9\u05d5\u05d1\u05d9.'
      );
      return;
    }

    onSave(numericBudget);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.backgroundOrbTop} />
      <View style={styles.backgroundOrbBottom} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Pressable onPress={onBack} style={({ pressed }) => [styles.backButton, pressed && styles.backPressed]}>
          <Text style={styles.backButtonText}>{'\u2192 \u05d7\u05d6\u05e8\u05d4 \u05dc\u05d1\u05d9\u05ea'}</Text>
        </Pressable>

        <View style={styles.heroCard}>
          <Text style={styles.eyebrow}>{'\u05ea\u05e7\u05e6\u05d9\u05d1'}</Text>
          <Text style={styles.title}>{'\u05ea\u05e7\u05e6\u05d9\u05d1 \u05d7\u05d5\u05d3\u05e9\u05d9'}</Text>
          <Text style={styles.subtitle}>
            {'\u05d4\u05d2\u05d3\u05e8\u05ea \u05ea\u05e7\u05e8\u05d4 \u05d7\u05d5\u05d3\u05e9\u05d9\u05ea \u05ea\u05e2\u05d6\u05d5\u05e8 \u05dc\u05da \u05dc\u05e8\u05d0\u05d5\u05ea \u05db\u05de\u05d4 \u05e0\u05e9\u05d0\u05e8 \u05dc\u05da \u05dc\u05d4\u05d5\u05e6\u05d9\u05d0 \u05d4\u05d7\u05d5\u05d3\u05e9.'}
          </Text>
        </View>

        <Pressable onPress={dismissKeyboard} style={styles.formCard}>
          <Text style={styles.fieldLabel}>{'\u05ea\u05e7\u05e8\u05d4 \u05d7\u05d5\u05d3\u05e9\u05d9\u05ea'}</Text>
          <TextInput
            ref={inputRef}
            keyboardType="numeric"
            placeholder={'\u20aa 0'}
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={budget}
            onChangeText={setBudget}
            inputAccessoryViewID={Platform.OS === 'ios' ? amountAccessoryId : undefined}
            returnKeyType="done"
            onSubmitEditing={dismissKeyboard}
          />

          <View style={styles.tipCard}>
            <Text style={styles.tipTitle}>{'\u05dc\u05de\u05d4 \u05d6\u05d4 \u05d8\u05d5\u05d1?'}</Text>
            <Text style={styles.tipText}>
              {'\u05d1\u05de\u05e7\u05d5\u05dd \u05e8\u05e7 \u05dc\u05e8\u05d0\u05d5\u05ea \u05d4\u05db\u05e0\u05e1\u05d5\u05ea \u05de\u05d5\u05dc \u05d4\u05d5\u05e6\u05d0\u05d5\u05ea, \u05ea\u05d5\u05db\u05dc \u05dc\u05d3\u05e2\u05ea \u05d0\u05dd \u05d0\u05ea\u05d4 \u05d1\u05de\u05e1\u05dc\u05d5\u05dc \u05e0\u05d9\u05d4\u05d5\u05dc \u05ea\u05e7\u05d9\u05df \u05dc\u05d7\u05d5\u05d3\u05e9 \u05d4\u05e0\u05d5\u05db\u05d7\u05d9.'}
            </Text>
          </View>

          <Pressable onPress={handleSave} style={({ pressed }) => [styles.saveButton, pressed && styles.savePressed]}>
            <Text style={styles.saveButtonText}>{'\u05e9\u05de\u05d9\u05e8\u05ea \u05ea\u05e7\u05e6\u05d9\u05d1'}</Text>
          </Pressable>
        </Pressable>
      </ScrollView>

      {Platform.OS === 'ios' && (
        <InputAccessoryView nativeID={amountAccessoryId}>
          <View style={styles.accessoryBar}>
            <Pressable onPress={dismissKeyboard} style={styles.accessoryButton}>
              <Text style={styles.accessoryButtonText}>{'\u05e1\u05d9\u05d5\u05dd'}</Text>
            </Pressable>
          </View>
        </InputAccessoryView>
      )}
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
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.backgroundWarm,
  },
  backgroundOrbBottom: {
    position: 'absolute',
    left: -70,
    bottom: 60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.backgroundAccent,
    opacity: 0.65,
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
    fontSize: 13,
    fontWeight: '700',
    color: colors.clay,
    textAlign: 'right',
  },
  title: {
    marginTop: spacing.sm,
    fontSize: 32,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'right',
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: 15,
    lineHeight: 23,
    color: colors.textSecondary,
    textAlign: 'right',
  },
  formCard: {
    backgroundColor: colors.card,
    borderRadius: radius.hero,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    ...shadows.card,
  },
  fieldLabel: {
    marginBottom: spacing.sm,
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'right',
  },
  input: {
    backgroundColor: colors.cardMuted,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 18,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  tipCard: {
    backgroundColor: colors.cardMuted,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    padding: spacing.md,
    marginBottom: spacing.xl,
  },
  tipTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'right',
  },
  tipText: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'right',
  },
  saveButton: {
    backgroundColor: colors.clay,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savePressed: {
    opacity: 0.88,
  },
  saveButtonText: {
    color: colors.card,
    fontSize: 17,
    fontWeight: '800',
  },
  accessoryBar: {
    backgroundColor: '#F8EFE4',
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    alignItems: 'flex-start',
  },
  accessoryButton: {
    backgroundColor: colors.clay,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  accessoryButtonText: {
    color: colors.card,
    fontSize: 14,
    fontWeight: '700',
  },
});

