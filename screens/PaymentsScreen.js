import { useEffect, useMemo, useState } from 'react';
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
import DateTimePicker from '@react-native-community/datetimepicker';

import { colors, radius, shadows, spacing } from '../theme';

const paymentTypes = [
  { key: 'one-time', label: 'חד פעמי' },
  { key: 'recurring', label: 'קבוע' },
];
const reminderOptions = ['בזמן', 'יום לפני', '3 ימים לפני', 'שבוע לפני'];
const fallbackPaymentCategories = ['חשמל', 'מים', 'ארנונה', 'אינטרנט', 'גן/חוגים', 'אחר'];
const notesAccessoryId = 'paymentsAccessory';

function formatDateValue(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return formatDateValue(new Date());
  }

  return new Intl.DateTimeFormat('he-IL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('he-IL', {
    style: 'currency',
    currency: 'ILS',
    maximumFractionDigits: 0,
  }).format(amount);
}

function buildDueLabel(payment) {
  return payment.type === 'recurring' ? `כל חודש ב-${payment.dayOfMonth}` : payment.dueDate;
}

function parseStoredDueDate(dueDate, dayOfMonth) {
  if (typeof dueDate === 'string' && dueDate.includes('/')) {
    const [day, month, year] = dueDate.split('/').map(Number);
    const parsed = new Date(year, month - 1, day);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  if (dayOfMonth) {
    const parsed = new Date();
    parsed.setDate(Number(dayOfMonth));
    return parsed;
  }

  return new Date();
}

function RequiredLabel({ children }) {
  return (
    <Text style={styles.fieldLabel}>
      <Text style={styles.requiredMark}>*</Text>
      {children}
    </Text>
  );
}

export default function PaymentsScreen({ payments, categories = fallbackPaymentCategories, onBack, onAdd, onToggle, onRemove, onEdit, initialPayment = null }) {
  const availableCategories = categories.length > 0 ? categories : fallbackPaymentCategories;
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentType, setPaymentType] = useState('one-time');
  const [selectedCategory, setSelectedCategory] = useState(availableCategories[0]);
  const [selectedReminder, setSelectedReminder] = useState(reminderOptions[1]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [pickerOpen, setPickerOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const isEditing = Boolean(initialPayment);

  const openPayments = payments.filter((payment) => !payment.paid);
  const recurringPayments = payments.filter((payment) => payment.type === 'recurring');
  const oneTimeOpenPayments = openPayments.filter((payment) => payment.type === 'one-time');
  const paidPayments = payments.filter((payment) => payment.paid);
  const upcomingTotal = openPayments.reduce((sum, payment) => sum + payment.amount, 0);
  const recurringTotal = recurringPayments.reduce((sum, payment) => sum + payment.amount, 0);
  const dateLabel = useMemo(() => formatDateValue(selectedDate), [selectedDate]);
  const dayOfMonth = String(selectedDate.getDate()).padStart(2, '0');

  useEffect(() => {
    if (!initialPayment) {
      setTitle('');
      setAmount('');
      setPaymentType('one-time');
      setSelectedCategory(availableCategories[0]);
      setSelectedReminder(reminderOptions[1]);
      setSelectedDate(new Date());
      setNotes('');
      setPickerOpen(false);
      return;
    }

    setTitle(initialPayment.title || '');
    setAmount(initialPayment.amount ? String(initialPayment.amount) : '');
    setPaymentType(initialPayment.type || 'one-time');
    setSelectedCategory(initialPayment.category || availableCategories[0]);
    setSelectedReminder(initialPayment.reminder || reminderOptions[1]);
    setNotes(initialPayment.notes || '');
    setSelectedDate(parseStoredDueDate(initialPayment.dueDate, initialPayment.dayOfMonth));
    setPickerOpen(false);
  }, [initialPayment, availableCategories]);

  function dismissKeyboard() {
    Keyboard.dismiss();
  }

  function resetForm() {
    setTitle('');
    setAmount('');
    setPaymentType('one-time');
    setSelectedCategory(availableCategories[0]);
    setSelectedReminder(reminderOptions[1]);
    setSelectedDate(new Date());
    setNotes('');
    setPickerOpen(false);
  }

  function handleSave() {
    dismissKeyboard();
    const numericAmount = Number(amount.replace(',', '.'));

    if (!title.trim()) {
      Alert.alert('חסר שם לתשלום', 'כדי לשמור תשלום צריך לכתוב על מה מדובר.');
      return;
    }

    if (!numericAmount || numericAmount <= 0) {
      Alert.alert('חסר סכום', 'כדי לשמור תשלום צריך להזין סכום חיובי.');
      return;
    }

    onAdd({
      id: initialPayment?.id || String(Date.now()),
      title: title.trim(),
      amount: numericAmount,
      type: paymentType,
      category: selectedCategory,
      reminder: selectedReminder,
      dueDate: paymentType === 'one-time' ? dateLabel : null,
      dayOfMonth: paymentType === 'recurring' ? dayOfMonth : null,
      notes: notes.trim(),
      paid: initialPayment?.paid || false,
      paidAt: initialPayment?.paidAt || null,
      createdAt: initialPayment?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    resetForm();
  }

  function handleRemove(paymentId) {
    Alert.alert('למחוק את התשלום?', 'אפשר תמיד להוסיף אותו שוב אחר כך.', [
      { text: 'ביטול', style: 'cancel' },
      { text: 'מחיקה', style: 'destructive', onPress: () => onRemove(paymentId) },
    ]);
  }

  function renderPayment(payment) {
    return (
      <View key={payment.id} style={styles.paymentRow}>
        <View style={styles.paymentActions}>
          <Pressable onPress={() => onEdit(payment)} style={({ pressed }) => [styles.editButton, pressed && styles.smallPressed]}>
            <Text style={styles.editButtonText}>ערוך</Text>
          </Pressable>
          <Pressable onPress={() => handleRemove(payment.id)} style={({ pressed }) => [styles.removeButton, pressed && styles.smallPressed]}>
            <Text style={styles.removeButtonText}>מחק</Text>
          </Pressable>
          <Pressable onPress={() => onToggle(payment.id)} style={({ pressed }) => [styles.toggleButton, payment.paid && styles.toggleButtonDone, pressed && styles.smallPressed]}>
            <Text style={[styles.toggleButtonText, payment.paid && styles.toggleButtonTextDone]}>
              {payment.paid ? 'החזר לפתוחים' : 'סמן כשולם'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.paymentContent}>
          <Text style={[styles.paymentTitle, payment.paid && styles.paymentTitleDone]}>{payment.title}</Text>
          <Text style={styles.paymentMeta}>{`${payment.category} · ${payment.type === 'recurring' ? 'קבוע' : 'חד פעמי'}`}</Text>
          <Text style={styles.paymentDue}>{`${buildDueLabel(payment)} · ${payment.reminder}`}</Text>
          {payment.notes ? <Text style={styles.paymentNotes}>{payment.notes}</Text> : null}
        </View>

        <Text style={[styles.paymentAmount, payment.paid && styles.paymentAmountDone]}>{formatCurrency(payment.amount)}</Text>
      </View>
    );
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
          <Text style={styles.eyebrow}>תשלומי הבית</Text>
          <Text style={styles.title}>{isEditing ? 'עריכת תשלום' : 'תשלומים לבית'}</Text>
          <Text style={styles.subtitle}>
            כאן מרכזים גם תשלומים קבועים וגם תשלומים קרובים, בצורה ברורה שלא מבלבלת בין מה שחוזר כל חודש לבין מה שמחכה לטיפול.
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>קבועים</Text>
            <Text style={[styles.summaryValue, styles.recurringValue]}>{recurringPayments.length}</Text>
          </View>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>חד פעמיים פתוחים</Text>
            <Text style={styles.summaryValue}>{oneTimeOpenPayments.length}</Text>
          </View>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>סכום פתוח</Text>
            <Text style={[styles.summaryValue, styles.amountValue]}>{formatCurrency(upcomingTotal)}</Text>
          </View>
        </View>

        <View style={styles.insightRow}>
          <View style={styles.insightCard}>
            <Text style={styles.insightLabel}>סה"כ קבוע חודשי</Text>
            <Text style={styles.insightValue}>{formatCurrency(recurringTotal)}</Text>
          </View>
          <View style={styles.insightCard}>
            <Text style={styles.insightLabel}>ממתינים לתשלום</Text>
            <Text style={styles.insightValue}>{openPayments.length}</Text>
          </View>
        </View>

        <Pressable onPress={dismissKeyboard} style={styles.formCard}>
          {isEditing ? (
            <View style={styles.editingNotice}>
              <Text style={styles.editingNoticeTitle}>מצב עריכה</Text>
              <Text style={styles.editingNoticeText}>אפשר לעדכן סכום, מועד או קטגוריה ולשמור את אותו תשלום.</Text>
            </View>
          ) : null}

          <Text style={styles.requiredHint}>שדות עם * הם שדות חובה</Text>

          <RequiredLabel>שם התשלום</RequiredLabel>
          <TextInput
            placeholder="למשל: חשבון חשמל"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={title}
            onChangeText={setTitle}
          />

          <RequiredLabel>סכום</RequiredLabel>
          <TextInput
            keyboardType="numeric"
            placeholder="₪ 0"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={amount}
            onChangeText={setAmount}
          />

          <RequiredLabel>סוג תשלום</RequiredLabel>
          <View style={styles.chipsWrap}>
            {paymentTypes.map((item) => {
              const isSelected = paymentType === item.key;
              return (
                <Pressable key={item.key} onPress={() => setPaymentType(item.key)} style={({ pressed }) => [styles.chip, isSelected && styles.chipSelected, pressed && styles.smallPressed]}>
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{item.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>קטגוריה</Text>
          <View style={styles.chipsWrap}>
            {availableCategories.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <Pressable key={category} onPress={() => setSelectedCategory(category)} style={({ pressed }) => [styles.chip, isSelected && styles.chipSelected, pressed && styles.smallPressed]}>
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{category}</Text>
                </Pressable>
              );
            })}
          </View>

          <RequiredLabel>{paymentType === 'recurring' ? 'יום בחודש' : 'מועד לתשלום'}</RequiredLabel>
          <Pressable onPress={() => setPickerOpen(true)} style={({ pressed }) => [styles.pickerField, pressed && styles.smallPressed]}>
            <Text style={styles.pickerFieldValue}>{paymentType === 'recurring' ? `כל חודש ב-${dayOfMonth}` : dateLabel}</Text>
          </Pressable>

          {paymentType === 'recurring' ? (
            <Text style={styles.inlineHint}>לתשלום קבוע נשמר היום בחודש שבו הוא יורד או אמור להופיע.</Text>
          ) : null}

          {pickerOpen && Platform.OS === 'ios' ? (
            <View style={styles.pickerCard}>
              <View style={styles.pickerHeader}>
                <Pressable onPress={() => setPickerOpen(false)} style={({ pressed }) => [styles.pickerDoneButton, pressed && styles.smallPressed]}>
                  <Text style={styles.pickerDoneText}>אישור</Text>
                </Pressable>
                <Text style={styles.pickerTitle}>{paymentType === 'recurring' ? 'בחירת יום בחודש' : 'בחירת תאריך'}</Text>
              </View>
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display="spinner"
                onChange={(event, value) => {
                  if (event?.type === 'dismissed' || !value) {
                    return;
                  }
                  setSelectedDate(value);
                }}
                textColor={colors.textPrimary}
                themeVariant="light"
              />
            </View>
          ) : null}

          {pickerOpen && Platform.OS === 'android' ? (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display="default"
              onChange={(event, value) => {
                setPickerOpen(false);
                if (event?.type === 'dismissed' || !value) {
                  return;
                }
                setSelectedDate(value);
              }}
            />
          ) : null}

          <Text style={styles.fieldLabel}>תזכורת</Text>
          <View style={styles.chipsWrap}>
            {reminderOptions.map((reminder) => {
              const isSelected = selectedReminder === reminder;
              return (
                <Pressable key={reminder} onPress={() => setSelectedReminder(reminder)} style={({ pressed }) => [styles.chip, isSelected && styles.chipSelected, pressed && styles.smallPressed]}>
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{reminder}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>הערה</Text>
          <TextInput
            placeholder="אופציונלי"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, styles.notesInput]}
            textAlign="right"
            value={notes}
            onChangeText={setNotes}
            multiline
            inputAccessoryViewID={Platform.OS === 'ios' ? notesAccessoryId : undefined}
          />

          <Pressable onPress={handleSave} style={({ pressed }) => [styles.addButton, pressed && styles.addPressed]}>
            <Text style={styles.addButtonText}>{isEditing ? 'שמירת שינויים' : 'הוספת תשלום'}</Text>
          </Pressable>
        </Pressable>

        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>תשלומים קבועים</Text>
          <View style={styles.listCard}>{recurringPayments.length === 0 ? <Text style={styles.emptyText}>עדיין לא הוגדרו תשלומים קבועים.</Text> : recurringPayments.map(renderPayment)}</View>
        </View>

        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>תשלומים חד פעמיים פתוחים</Text>
          <View style={styles.listCard}>{oneTimeOpenPayments.length === 0 ? <Text style={styles.emptyText}>אין כרגע תשלומים חד פעמיים פתוחים.</Text> : oneTimeOpenPayments.map(renderPayment)}</View>
        </View>

        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>תשלומים ששולמו</Text>
          <View style={styles.listCard}>{paidPayments.length === 0 ? <Text style={styles.emptyText}>עדיין לא סומנו תשלומים כשולמו.</Text> : paidPayments.map(renderPayment)}</View>
        </View>
      </ScrollView>

      {Platform.OS === 'ios' && (
        <InputAccessoryView nativeID={notesAccessoryId}>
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
  backButtonText: { color: colors.sage, fontSize: 14, fontWeight: '700', textAlign: 'right' },
  heroCard: { backgroundColor: colors.hero, borderRadius: radius.hero, padding: spacing.xl, borderWidth: 1, borderColor: colors.borderSoft, marginBottom: spacing.lg },
  eyebrow: { color: colors.sage, fontSize: 13, fontWeight: '700', textAlign: 'right' },
  title: { marginTop: spacing.sm, color: colors.textPrimary, fontSize: 30, fontWeight: '800', textAlign: 'right' },
  subtitle: { marginTop: spacing.sm, color: colors.textSecondary, fontSize: 15, lineHeight: 23, textAlign: 'right' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', columnGap: spacing.md, marginBottom: spacing.lg },
  summaryTile: { flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.md, alignItems: 'flex-end', ...shadows.soft },
  summaryLabel: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', textAlign: 'right' },
  summaryValue: { marginTop: spacing.sm, color: colors.textPrimary, fontSize: 22, fontWeight: '800', textAlign: 'right' },
  recurringValue: { color: colors.goldDeep },
  amountValue: { color: colors.terracotta },
  insightRow: { flexDirection: 'row', justifyContent: 'space-between', columnGap: spacing.md, marginBottom: spacing.lg },
  insightCard: { flex: 1, backgroundColor: '#F7F0E8', borderRadius: radius.lg, borderWidth: 1, borderColor: '#E3D4C5', padding: spacing.md, alignItems: 'flex-end' },
  insightLabel: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', textAlign: 'right' },
  insightValue: { marginTop: spacing.sm, color: colors.textPrimary, fontSize: 20, fontWeight: '800', textAlign: 'right' },
  formCard: { backgroundColor: colors.card, borderRadius: radius.hero, padding: spacing.xl, borderWidth: 1, borderColor: colors.borderSoft, ...shadows.card },
  editingNotice: { backgroundColor: '#EEF4EF', borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.md, marginBottom: spacing.lg, alignItems: 'flex-end' },
  editingNoticeTitle: { color: colors.sage, fontSize: 13, fontWeight: '800', textAlign: 'right' },
  editingNoticeText: { marginTop: spacing.xs, color: colors.textSecondary, fontSize: 13, lineHeight: 19, textAlign: 'right' },
  requiredHint: { color: colors.textMuted, fontSize: 13, textAlign: 'right', marginBottom: spacing.lg },
  fieldLabel: { marginBottom: spacing.sm, fontSize: 16, fontWeight: '700', color: colors.textPrimary, textAlign: 'right' },
  requiredMark: { color: colors.terracotta },
  input: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: 18, color: colors.textPrimary, marginBottom: spacing.lg },
  notesInput: { minHeight: 88, textAlignVertical: 'top' },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: spacing.sm, marginBottom: spacing.lg },
  chip: { backgroundColor: colors.cardMuted, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1, borderColor: colors.borderSoft },
  chipSelected: { backgroundColor: colors.sage, borderColor: colors.sage },
  chipText: { color: colors.textSecondary, fontSize: 14, fontWeight: '600', textAlign: 'right' },
  chipTextSelected: { color: colors.card },
  pickerField: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, paddingHorizontal: spacing.md, paddingVertical: spacing.md, marginBottom: spacing.lg, alignItems: 'flex-end' },
  pickerFieldValue: { color: colors.textPrimary, fontSize: 18, fontWeight: '600', textAlign: 'right' },
  inlineHint: { color: colors.textMuted, fontSize: 12, textAlign: 'right', marginBottom: spacing.lg },
  pickerCard: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.md, marginBottom: spacing.lg },
  pickerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  pickerDoneButton: { backgroundColor: colors.sage, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  pickerDoneText: { color: colors.card, fontSize: 12, fontWeight: '700' },
  pickerTitle: { color: colors.textPrimary, fontSize: 14, fontWeight: '700', textAlign: 'right' },
  addButton: { backgroundColor: colors.sage, borderRadius: radius.lg, paddingVertical: spacing.md, alignItems: 'center', justifyContent: 'center' },
  addPressed: { opacity: 0.88 },
  addButtonText: { color: colors.card, fontSize: 17, fontWeight: '800' },
  listSection: { marginTop: spacing.xl },
  sectionTitle: { fontSize: 24, fontWeight: '700', color: colors.textPrimary, textAlign: 'right', marginBottom: spacing.lg },
  listCard: { backgroundColor: colors.card, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.lg },
  emptyText: { color: colors.textMuted, fontSize: 14, textAlign: 'right' },
  paymentRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderSoft, columnGap: spacing.md },
  paymentContent: { flex: 1, alignItems: 'flex-end' },
  paymentTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '700', textAlign: 'right' },
  paymentTitleDone: { color: colors.textMuted, textDecorationLine: 'line-through' },
  paymentMeta: { marginTop: spacing.xs, color: colors.textSecondary, fontSize: 13, textAlign: 'right' },
  paymentDue: { marginTop: spacing.xs, color: colors.sage, fontSize: 12, fontWeight: '700', textAlign: 'right' },
  paymentNotes: { marginTop: spacing.xs, color: colors.textMuted, fontSize: 12, lineHeight: 18, textAlign: 'right' },
  paymentAmount: { color: colors.terracotta, fontSize: 15, fontWeight: '800', textAlign: 'left' },
  paymentAmountDone: { color: colors.textMuted },
  paymentActions: { flexDirection: 'row', alignItems: 'center', columnGap: spacing.sm },
  toggleButton: { backgroundColor: colors.heroBadge, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  toggleButtonDone: { backgroundColor: '#DCEBDD' },
  toggleButtonText: { color: colors.clay, fontSize: 12, fontWeight: '700' },
  toggleButtonTextDone: { color: colors.sage },
  editButton: { backgroundColor: colors.cardMuted, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderWidth: 1, borderColor: colors.borderSoft },
  editButtonText: { color: colors.clay, fontSize: 12, fontWeight: '700' },
  removeButton: { backgroundColor: '#F6E5D4', borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  removeButtonText: { color: colors.terracotta, fontSize: 12, fontWeight: '700' },
  smallPressed: { opacity: 0.82 },
  accessoryBar: { backgroundColor: '#F8EFE4', borderTopWidth: 1, borderTopColor: colors.borderSoft, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, alignItems: 'flex-start' },
  accessoryButton: { backgroundColor: colors.sage, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  accessoryButtonText: { color: colors.card, fontSize: 14, fontWeight: '700' },
});
