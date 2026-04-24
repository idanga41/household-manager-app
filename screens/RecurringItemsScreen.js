import { useMemo, useRef, useState } from 'react';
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

const itemTypes = [
  { key: 'expense', label: 'הוצאה קבועה' },
  { key: 'income', label: 'הכנסה קבועה' },
];

const expenseLabels = ['שכירות', 'חשבונות', 'מסגרות', 'ביטוחים', 'אחר'];
const incomeLabels = ['משכורת', 'קצבה', 'עסק', 'החזר', 'אחר'];
const amountAccessoryId = 'recurringAmountAccessory';

function formatCurrency(amount) {
  return new Intl.NumberFormat('he-IL', {
    style: 'currency',
    currency: 'ILS',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function RecurringItemsScreen({ items, onBack, onAdd, onRemove }) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedType, setSelectedType] = useState('expense');
  const [selectedLabel, setSelectedLabel] = useState(expenseLabels[0]);
  const descriptionRef = useRef(null);

  const labels = useMemo(
    () => (selectedType === 'expense' ? expenseLabels : incomeLabels),
    [selectedType]
  );

  const recurringExpenses = items.filter((item) => item.type === 'expense');
  const recurringIncomes = items.filter((item) => item.type === 'income');
  const totalRecurringExpenses = recurringExpenses.reduce((sum, item) => sum + item.amount, 0);
  const totalRecurringIncomes = recurringIncomes.reduce((sum, item) => sum + item.amount, 0);

  function dismissKeyboard() {
    Keyboard.dismiss();
  }

  function handleTypeChange(nextType) {
    dismissKeyboard();
    setSelectedType(nextType);
    setSelectedLabel(nextType === 'expense' ? expenseLabels[0] : incomeLabels[0]);
  }

  function handleSave() {
    dismissKeyboard();

    const numericAmount = Number(amount.replace(',', '.'));

    if (!numericAmount || numericAmount <= 0) {
      Alert.alert('חסר סכום', 'כדי לשמור פריט קבוע צריך להזין סכום חיובי.');
      return;
    }

    onAdd({
      id: String(Date.now()),
      type: selectedType,
      amount: numericAmount,
      description: description.trim() || (selectedType === 'expense' ? 'הוצאה קבועה חדשה' : 'הכנסה קבועה חדשה'),
      label: selectedLabel,
      frequency: 'monthly',
      createdAt: new Date().toISOString(),
    });

    setAmount('');
    setDescription('');
    setSelectedLabel(selectedType === 'expense' ? expenseLabels[0] : incomeLabels[0]);
  }

  function handleRemove(itemId) {
    Alert.alert('למחוק את הפריט?', 'אפשר תמיד להוסיף אותו שוב אחר כך.', [
      { text: 'ביטול', style: 'cancel' },
      {
        text: 'מחיקה',
        style: 'destructive',
        onPress: () => onRemove(itemId),
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.backgroundOrbTop} />
      <View style={styles.backgroundOrbBottom} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable onPress={onBack} style={({ pressed }) => [styles.backButton, pressed && styles.backPressed]}>
          <Text style={styles.backButtonText}>→ חזרה</Text>
        </Pressable>

        <View style={styles.heroCard}>
          <Text style={styles.eyebrow}>קבועות הבית</Text>
          <Text style={styles.title}>הכנסות והוצאות קבועות</Text>
          <Text style={styles.subtitle}>
            כאן מגדירים את העוגנים של משק הבית: משכורת, שכירות, חשבונות וכל דבר שחוזר כל חודש.
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>הכנסות קבועות</Text>
            <Text style={[styles.summaryValue, styles.incomeValue]}>{formatCurrency(totalRecurringIncomes)}</Text>
          </View>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>הוצאות קבועות</Text>
            <Text style={[styles.summaryValue, styles.expenseValue]}>{formatCurrency(totalRecurringExpenses)}</Text>
          </View>
        </View>

        <Pressable onPress={dismissKeyboard} style={styles.formCard}>
          <Text style={styles.fieldLabel}>סוג פריט</Text>
          <View style={styles.typeWrap}>
            {itemTypes.map((itemType) => {
              const isSelected = selectedType === itemType.key;

              return (
                <Pressable
                  key={itemType.key}
                  onPress={() => handleTypeChange(itemType.key)}
                  style={({ pressed }) => [
                    styles.typeChip,
                    isSelected && styles.typeChipSelected,
                    pressed && styles.chipPressed,
                  ]}
                >
                  <Text style={[styles.typeChipText, isSelected && styles.typeChipTextSelected]}>
                    {itemType.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>סכום חודשי</Text>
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
            placeholder={selectedType === 'expense' ? 'למשל: שכר דירה' : 'למשל: משכורת עיקרית'}
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={description}
            onChangeText={setDescription}
            returnKeyType="done"
            onSubmitEditing={dismissKeyboard}
          />

          <Text style={styles.fieldLabel}>{selectedType === 'expense' ? 'סוג הוצאה' : 'מקור הכנסה'}</Text>
          <View style={styles.labelsWrap}>
            {labels.map((label) => {
              const isSelected = selectedLabel === label;

              return (
                <Pressable
                  key={label}
                  onPress={() => {
                    dismissKeyboard();
                    setSelectedLabel(label);
                  }}
                  style={({ pressed }) => [
                    styles.labelChip,
                    isSelected && styles.labelChipSelected,
                    pressed && styles.chipPressed,
                  ]}
                >
                  <Text style={[styles.labelChipText, isSelected && styles.labelChipTextSelected]}>{label}</Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable onPress={handleSave} style={({ pressed }) => [styles.saveButton, pressed && styles.savePressed]}>
            <Text style={styles.saveButtonText}>הוספת פריט קבוע</Text>
          </Pressable>
        </Pressable>

        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>פריטים קבועים שהוגדרו</Text>
          <View style={styles.listCard}>
            {items.length === 0 ? (
              <Text style={styles.emptyText}>עדיין לא הוגדרו פריטים קבועים.</Text>
            ) : (
              items.map((item, index) => (
                <View key={item.id} style={[styles.itemRow, index === items.length - 1 && styles.itemRowLast]}>
                  <Pressable
                    onPress={() => handleRemove(item.id)}
                    style={({ pressed }) => [styles.removeButton, pressed && styles.removePressed]}
                  >
                    <Text style={styles.removeButtonText}>מחיקה</Text>
                  </Pressable>

                  <View style={styles.itemContent}>
                    <Text style={styles.itemTitle}>{item.description}</Text>
                    <Text style={styles.itemMeta}>{`${item.label} · ${item.type === 'expense' ? 'הוצאה קבועה' : 'הכנסה קבועה'}`}</Text>
                  </View>

                  <Text style={[styles.itemAmount, item.type === 'income' && styles.incomeValue]}>
                    {formatCurrency(item.amount)}
                  </Text>
                </View>
              ))
            )}
          </View>
        </View>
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
    fontSize: 30,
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
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    columnGap: spacing.md,
    marginBottom: spacing.lg,
  },
  summaryTile: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    padding: spacing.md,
    alignItems: 'flex-end',
    ...shadows.soft,
  },
  summaryLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'right',
  },
  summaryValue: {
    marginTop: spacing.sm,
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'right',
  },
  incomeValue: {
    color: colors.goldDeep,
  },
  expenseValue: {
    color: colors.terracotta,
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
  typeWrap: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  typeChip: {
    backgroundColor: colors.cardMuted,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  typeChipSelected: {
    backgroundColor: colors.clay,
    borderColor: colors.clay,
  },
  typeChipText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'right',
  },
  typeChipTextSelected: {
    color: colors.card,
  },
  chipPressed: {
    opacity: 0.85,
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
  labelsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  labelChip: {
    backgroundColor: colors.cardMuted,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  labelChipSelected: {
    backgroundColor: colors.clay,
    borderColor: colors.clay,
  },
  labelChipText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
  },
  labelChipTextSelected: {
    color: colors.card,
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
  listSection: {
    marginTop: spacing.xl,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'right',
    marginBottom: spacing.lg,
  },
  listCard: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    padding: spacing.lg,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
    textAlign: 'right',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
    columnGap: spacing.md,
  },
  itemRowLast: {
    borderBottomWidth: 0,
  },
  itemContent: {
    flex: 1,
    alignItems: 'flex-end',
  },
  itemTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'right',
  },
  itemMeta: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: 13,
    textAlign: 'right',
  },
  itemAmount: {
    color: colors.terracotta,
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'left',
  },
  removeButton: {
    backgroundColor: '#F6E5D4',
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  removePressed: {
    opacity: 0.82,
  },
  removeButtonText: {
    color: colors.terracotta,
    fontSize: 12,
    fontWeight: '700',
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

