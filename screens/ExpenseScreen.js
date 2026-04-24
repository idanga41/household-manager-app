import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Image,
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
import * as ImagePicker from 'expo-image-picker';

import { colors, radius, shadows, spacing } from '../theme';

const fallbackCategories = ['סופר', 'חשבונות', 'בית', 'ילדים', 'תחבורה', 'אחר'];
const amountAccessoryId = 'expenseAmountAccessory';
const receiptAccessoryId = 'expenseReceiptAccessory';

export default function ExpenseScreen({ onBack, onSave, categories = fallbackCategories, initialExpense = null }) {
  const availableCategories = categories.length > 0 ? categories : fallbackCategories;
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(availableCategories[0]);
  const [receiptLink, setReceiptLink] = useState('');
  const [receiptImageUri, setReceiptImageUri] = useState('');
  const descriptionRef = useRef(null);
  const receiptRef = useRef(null);
  const isEditing = Boolean(initialExpense);

  useEffect(() => {
    if (!initialExpense) {
      setAmount('');
      setDescription('');
      setSelectedCategory(availableCategories[0]);
      setReceiptLink('');
      setReceiptImageUri('');
      return;
    }

    setAmount(initialExpense.amount ? String(initialExpense.amount) : '');
    setDescription(initialExpense.description || '');
    setSelectedCategory(initialExpense.category || availableCategories[0]);
    setReceiptLink(initialExpense.receiptLink || '');
    setReceiptImageUri(initialExpense.receiptImageUri || '');
  }, [initialExpense, availableCategories]);

  function dismissKeyboard() {
    Keyboard.dismiss();
  }

  async function handlePickReceiptImage() {
    dismissKeyboard();

    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert('אין הרשאה לתמונות', 'כדי לצרף צילום קבלה צריך לאשר גישה לתמונות.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.7,
      });

      if (result.canceled || !result.assets?.[0]?.uri) {
        return;
      }

      setReceiptImageUri(result.assets[0].uri);
    } catch (error) {
      Alert.alert('לא הצלחנו לבחור תמונה', 'יש תקלה זמנית בגישה לגלריה.');
    }
  }

  function clearReceiptImage() {
    setReceiptImageUri('');
  }

  function handleSave() {
    dismissKeyboard();
    const numericAmount = Number(amount.replace(',', '.'));

    if (!numericAmount || numericAmount <= 0) {
      Alert.alert('חסר סכום', 'כדי לשמור הוצאה צריך להזין סכום חיובי.');
      return;
    }

    onSave({
      id: initialExpense?.id || String(Date.now()),
      amount: numericAmount,
      description: description.trim() || 'הוצאה חדשה',
      category: selectedCategory,
      receiptLink: receiptLink.trim(),
      receiptImageUri,
      hasReceipt: Boolean(receiptLink.trim() || receiptImageUri),
      createdAt: initialExpense?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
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
          <Text style={styles.eyebrow}>הוצאות</Text>
          <Text style={styles.title}>{isEditing ? 'עריכת הוצאה' : 'הוספת הוצאה'}</Text>
          <Text style={styles.subtitle}>עכשיו אפשר לשייך להוצאה גם קבלה דיגיטלית וגם צילום קבלה מהגלריה, כדי לשמור הכול במקום אחד.</Text>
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
            placeholder="למשל: קניות לשבת"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={description}
            onChangeText={setDescription}
            returnKeyType="next"
            onSubmitEditing={() => receiptRef.current?.focus()}
          />

          <Text style={styles.fieldLabel}>קטגוריה</Text>
          <View style={styles.categoriesWrap}>
            {availableCategories.map((category) => {
              const isSelected = selectedCategory === category;

              return (
                <Pressable
                  key={category}
                  onPress={() => {
                    dismissKeyboard();
                    setSelectedCategory(category);
                  }}
                  style={({ pressed }) => [styles.categoryChip, isSelected && styles.categoryChipSelected, pressed && styles.categoryChipPressed]}
                >
                  <Text style={[styles.categoryChipText, isSelected && styles.categoryChipTextSelected]}>{category}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>קישור לקבלה דיגיטלית</Text>
          <TextInput
            ref={receiptRef}
            placeholder="https://..."
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            value={receiptLink}
            onChangeText={setReceiptLink}
            inputAccessoryViewID={Platform.OS === 'ios' ? receiptAccessoryId : undefined}
            returnKeyType="done"
            onSubmitEditing={dismissKeyboard}
          />

          <Text style={styles.fieldLabel}>צילום קבלה</Text>
          <View style={styles.receiptActionsRow}>
            {receiptImageUri ? (
              <Pressable onPress={clearReceiptImage} style={({ pressed }) => [styles.receiptGhostButton, pressed && styles.savePressed]}>
                <Text style={styles.receiptGhostButtonText}>הסר צילום</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={handlePickReceiptImage} style={({ pressed }) => [styles.receiptPrimaryButton, pressed && styles.savePressed]}>
              <Text style={styles.receiptPrimaryButtonText}>{receiptImageUri ? 'החלפת צילום' : 'בחירה מהגלריה'}</Text>
            </Pressable>
          </View>

          {receiptImageUri ? (
            <View style={styles.receiptPreviewCard}>
              <Image source={{ uri: receiptImageUri }} style={styles.receiptPreviewImage} />
              <Text style={styles.receiptPreviewText}>צילום קבלה נשמר להוצאה הזו</Text>
            </View>
          ) : null}

          <View style={styles.receiptNoteCard}>
            <Text style={styles.receiptNoteTitle}>קבלות</Text>
            <Text style={styles.receiptNoteText}>אפשר לשמור על כל הוצאה גם קישור דיגיטלי וגם צילום מהטלפון. כך יהיה קל למצוא מסמכים אחר כך.</Text>
          </View>

          <Pressable onPress={handleSave} style={({ pressed }) => [styles.saveButton, pressed && styles.savePressed]}>
            <Text style={styles.saveButtonText}>{isEditing ? 'שמירת שינויים' : 'שמירת הוצאה'}</Text>
          </Pressable>
        </Pressable>
      </ScrollView>

      {Platform.OS === 'ios' && (
        <>
          <InputAccessoryView nativeID={amountAccessoryId}>
            <View style={styles.accessoryBar}>
              <Pressable onPress={dismissKeyboard} style={styles.accessoryButton}>
                <Text style={styles.accessoryButtonText}>סיום</Text>
              </Pressable>
            </View>
          </InputAccessoryView>
          <InputAccessoryView nativeID={receiptAccessoryId}>
            <View style={styles.accessoryBar}>
              <Pressable onPress={dismissKeyboard} style={styles.accessoryButton}>
                <Text style={styles.accessoryButtonText}>סיום</Text>
              </Pressable>
            </View>
          </InputAccessoryView>
        </>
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
  backButtonText: { color: colors.terracotta, fontSize: 14, fontWeight: '700', textAlign: 'right' },
  heroCard: { backgroundColor: colors.hero, borderRadius: radius.hero, padding: spacing.xl, borderWidth: 1, borderColor: colors.borderSoft, marginBottom: spacing.lg },
  eyebrow: { fontSize: 13, fontWeight: '700', color: colors.terracotta, textAlign: 'right' },
  title: { marginTop: spacing.sm, fontSize: 32, fontWeight: '800', color: colors.textPrimary, textAlign: 'right' },
  subtitle: { marginTop: spacing.sm, fontSize: 15, lineHeight: 23, color: colors.textSecondary, textAlign: 'right' },
  formCard: { backgroundColor: colors.card, borderRadius: radius.hero, padding: spacing.xl, borderWidth: 1, borderColor: colors.borderSoft, ...shadows.card },
  fieldLabel: { marginBottom: spacing.sm, fontSize: 16, fontWeight: '700', color: colors.textPrimary, textAlign: 'right' },
  input: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: 18, color: colors.textPrimary, marginBottom: spacing.lg },
  categoriesWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: spacing.sm, marginBottom: spacing.xl },
  categoryChip: { backgroundColor: colors.cardMuted, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1, borderColor: colors.borderSoft },
  categoryChipSelected: { backgroundColor: colors.terracotta, borderColor: colors.terracotta },
  categoryChipPressed: { opacity: 0.85 },
  categoryChipText: { color: colors.textSecondary, fontSize: 14, fontWeight: '600', textAlign: 'right' },
  categoryChipTextSelected: { color: colors.card },
  receiptActionsRow: { flexDirection: 'row', justifyContent: 'space-between', columnGap: spacing.md, marginBottom: spacing.lg },
  receiptPrimaryButton: { flex: 1, backgroundColor: colors.heroBadge, borderRadius: radius.lg, paddingVertical: spacing.md, alignItems: 'center', justifyContent: 'center' },
  receiptPrimaryButtonText: { color: colors.terracotta, fontSize: 14, fontWeight: '700' },
  receiptGhostButton: { width: 110, backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, paddingVertical: spacing.md, alignItems: 'center', justifyContent: 'center' },
  receiptGhostButtonText: { color: colors.textSecondary, fontSize: 13, fontWeight: '700' },
  receiptPreviewCard: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.md, marginBottom: spacing.lg },
  receiptPreviewImage: { width: '100%', height: 180, borderRadius: radius.lg, marginBottom: spacing.sm },
  receiptPreviewText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', textAlign: 'right' },
  receiptNoteCard: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.md, marginBottom: spacing.xl },
  receiptNoteTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '700', textAlign: 'right' },
  receiptNoteText: { marginTop: spacing.xs, color: colors.textSecondary, fontSize: 14, lineHeight: 22, textAlign: 'right' },
  saveButton: { backgroundColor: colors.terracotta, borderRadius: radius.lg, paddingVertical: spacing.md, alignItems: 'center', justifyContent: 'center' },
  savePressed: { opacity: 0.88 },
  saveButtonText: { color: colors.card, fontSize: 17, fontWeight: '800' },
  accessoryBar: { backgroundColor: '#F8EFE4', borderTopWidth: 1, borderTopColor: colors.borderSoft, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, alignItems: 'flex-start' },
  accessoryButton: { backgroundColor: colors.terracotta, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  accessoryButtonText: { color: colors.card, fontSize: 14, fontWeight: '700' },
});
