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

const fallbackCategories = ['סופר', 'פארם', 'ירקות', 'לבית', 'אחר'];
const quantityAccessoryId = 'shoppingQuantityAccessory';

export default function ShoppingScreen({ items, categories = fallbackCategories, onBack, onAdd, onToggle, onRemove, onEdit, initialItem = null }) {
  const availableCategories = categories.length > 0 ? categories : fallbackCategories;
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [selectedCategory, setSelectedCategory] = useState(availableCategories[0]);
  const nameRef = useRef(null);
  const isEditing = Boolean(initialItem);

  const pendingItems = items.filter((item) => !item.completed);
  const completedItems = items.filter((item) => item.completed);

  useEffect(() => {
    if (!initialItem) {
      setName('');
      setQuantity('1');
      setSelectedCategory(availableCategories[0]);
      return;
    }

    setName(initialItem.name || '');
    setQuantity(initialItem.quantity || '1');
    setSelectedCategory(initialItem.category || availableCategories[0]);
    setTimeout(() => nameRef.current?.focus(), 120);
  }, [initialItem, availableCategories]);

  function dismissKeyboard() {
    Keyboard.dismiss();
  }

  function resetForm() {
    setName('');
    setQuantity('1');
    setSelectedCategory(availableCategories[0]);
  }

  function handleSave() {
    dismissKeyboard();

    if (!name.trim()) {
      Alert.alert('חסר פריט', 'כדי להוסיף לרשימת הקניות צריך להזין שם פריט.');
      return;
    }

    onAdd({
      id: initialItem?.id || String(Date.now()),
      name: name.trim(),
      quantity: quantity.trim() || '1',
      category: selectedCategory,
      completed: initialItem?.completed || false,
      completedAt: initialItem?.completedAt || null,
      createdAt: initialItem?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    resetForm();
    setTimeout(() => nameRef.current?.focus(), 120);
  }

  function handleRemove(itemId) {
    Alert.alert('למחוק את הפריט?', 'אפשר תמיד להוסיף אותו שוב אחר כך.', [
      { text: 'ביטול', style: 'cancel' },
      { text: 'מחיקה', style: 'destructive', onPress: () => onRemove(itemId) },
    ]);
  }

  function renderItem(item) {
    return (
      <View key={item.id} style={styles.itemRow}>
        <View style={styles.itemActions}>
          <Pressable onPress={() => onEdit(item)} style={({ pressed }) => [styles.editButton, pressed && styles.smallPressed]}>
            <Text style={styles.editButtonText}>ערוך</Text>
          </Pressable>
          <Pressable onPress={() => handleRemove(item.id)} style={({ pressed }) => [styles.removeButton, pressed && styles.smallPressed]}>
            <Text style={styles.removeButtonText}>מחק</Text>
          </Pressable>
          <Pressable
            onPress={() => onToggle(item.id)}
            style={({ pressed }) => [styles.toggleButton, item.completed && styles.toggleButtonDone, pressed && styles.smallPressed]}
          >
            <Text style={[styles.toggleButtonText, item.completed && styles.toggleButtonTextDone]}>
              {item.completed ? 'החזר לפתוחים' : 'סמן כנקנה'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.itemContent}>
          <Text style={[styles.itemTitle, item.completed && styles.itemTitleDone]}>{item.name}</Text>
          <Text style={styles.itemMeta}>{`${item.category} · כמות ${item.quantity}`}</Text>
        </View>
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
          <Text style={styles.eyebrow}>קניות לבית</Text>
          <Text style={styles.title}>{isEditing ? 'עריכת פריט קנייה' : 'רשימת קניות'}</Text>
          <Text style={styles.subtitle}>
            רשימה משותפת לבית כדי לדעת מה חסר, מה כבר נקנה ומה עוד צריך להוסיף בדרך.
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>מחכים לקנייה</Text>
            <Text style={styles.summaryValue}>{pendingItems.length}</Text>
          </View>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>כבר נקנו</Text>
            <Text style={[styles.summaryValue, styles.doneValue]}>{completedItems.length}</Text>
          </View>
        </View>

        <Pressable onPress={dismissKeyboard} style={styles.formCard}>
          {isEditing ? (
            <View style={styles.editingNotice}>
              <Text style={styles.editingNoticeTitle}>מצב עריכה</Text>
              <Text style={styles.editingNoticeText}>אפשר לעדכן שם, כמות או קטגוריה ולשמור את אותו פריט.</Text>
            </View>
          ) : null}

          <Text style={styles.fieldLabel}>מה צריך לקנות?</Text>
          <TextInput
            ref={nameRef}
            placeholder="למשל: חלב"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={name}
            onChangeText={setName}
            returnKeyType="next"
          />

          <Text style={styles.fieldLabel}>כמות</Text>
          <TextInput
            keyboardType="numeric"
            placeholder="1"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={quantity}
            onChangeText={setQuantity}
            inputAccessoryViewID={Platform.OS === 'ios' ? quantityAccessoryId : undefined}
            returnKeyType="done"
            onSubmitEditing={dismissKeyboard}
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
                  style={({ pressed }) => [styles.categoryChip, isSelected && styles.categoryChipSelected, pressed && styles.smallPressed]}
                >
                  <Text style={[styles.categoryChipText, isSelected && styles.categoryChipTextSelected]}>{category}</Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable onPress={handleSave} style={({ pressed }) => [styles.addButton, pressed && styles.addPressed]}>
            <Text style={styles.addButtonText}>{isEditing ? 'שמירת שינויים' : 'הוספת פריט לרשימה'}</Text>
          </Pressable>
        </Pressable>

        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>מה נשאר לקנות</Text>
          <View style={styles.listCard}>
            {pendingItems.length === 0 ? <Text style={styles.emptyText}>אין כרגע פריטים פתוחים ברשימה.</Text> : pendingItems.map(renderItem)}
          </View>
        </View>

        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>כבר נקנה</Text>
          <View style={styles.listCard}>
            {completedItems.length === 0 ? <Text style={styles.emptyText}>עדיין לא סימנתם שום פריט כנקנה.</Text> : completedItems.map(renderItem)}
          </View>
        </View>
      </ScrollView>

      {Platform.OS === 'ios' && (
        <InputAccessoryView nativeID={quantityAccessoryId}>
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
  backButtonText: { color: colors.terracotta, fontSize: 14, fontWeight: '700', textAlign: 'right' },
  heroCard: { backgroundColor: colors.hero, borderRadius: radius.hero, padding: spacing.xl, borderWidth: 1, borderColor: colors.borderSoft, marginBottom: spacing.lg },
  eyebrow: { fontSize: 13, fontWeight: '700', color: colors.terracotta, textAlign: 'right' },
  title: { marginTop: spacing.sm, fontSize: 32, fontWeight: '800', color: colors.textPrimary, textAlign: 'right' },
  subtitle: { marginTop: spacing.sm, fontSize: 15, lineHeight: 23, color: colors.textSecondary, textAlign: 'right' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', columnGap: spacing.md, marginBottom: spacing.lg },
  summaryTile: { flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.md, alignItems: 'flex-end', ...shadows.soft },
  summaryLabel: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', textAlign: 'right' },
  summaryValue: { marginTop: spacing.sm, color: colors.textPrimary, fontSize: 24, fontWeight: '800', textAlign: 'right' },
  doneValue: { color: colors.sage },
  formCard: { backgroundColor: colors.card, borderRadius: radius.hero, padding: spacing.xl, borderWidth: 1, borderColor: colors.borderSoft, ...shadows.card },
  editingNotice: { backgroundColor: '#F7EFE6', borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.md, marginBottom: spacing.lg, alignItems: 'flex-end' },
  editingNoticeTitle: { color: colors.clay, fontSize: 13, fontWeight: '800', textAlign: 'right' },
  editingNoticeText: { marginTop: spacing.xs, color: colors.textSecondary, fontSize: 13, lineHeight: 19, textAlign: 'right' },
  fieldLabel: { marginBottom: spacing.sm, fontSize: 16, fontWeight: '700', color: colors.textPrimary, textAlign: 'right' },
  input: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: 18, color: colors.textPrimary, marginBottom: spacing.lg },
  categoriesWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: spacing.sm, marginBottom: spacing.xl },
  categoryChip: { backgroundColor: colors.cardMuted, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1, borderColor: colors.borderSoft },
  categoryChipSelected: { backgroundColor: colors.terracotta, borderColor: colors.terracotta },
  categoryChipText: { color: colors.textSecondary, fontSize: 14, fontWeight: '600', textAlign: 'right' },
  categoryChipTextSelected: { color: colors.card },
  addButton: { backgroundColor: colors.terracotta, borderRadius: radius.lg, paddingVertical: spacing.md, alignItems: 'center', justifyContent: 'center' },
  addPressed: { opacity: 0.88 },
  addButtonText: { color: colors.card, fontSize: 17, fontWeight: '800' },
  listSection: { marginTop: spacing.xl },
  sectionTitle: { fontSize: 24, fontWeight: '700', color: colors.textPrimary, textAlign: 'right', marginBottom: spacing.lg },
  listCard: { backgroundColor: colors.card, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.lg },
  emptyText: { color: colors.textMuted, fontSize: 14, textAlign: 'right' },
  itemRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderSoft, columnGap: spacing.md },
  itemContent: { flex: 1, alignItems: 'flex-end' },
  itemTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '700', textAlign: 'right' },
  itemTitleDone: { color: colors.textMuted, textDecorationLine: 'line-through' },
  itemMeta: { marginTop: spacing.xs, color: colors.textSecondary, fontSize: 13, textAlign: 'right' },
  itemActions: { flexDirection: 'row', alignItems: 'center', columnGap: spacing.sm },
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
  accessoryButton: { backgroundColor: colors.terracotta, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  accessoryButtonText: { color: colors.card, fontSize: 14, fontWeight: '700' },
});
