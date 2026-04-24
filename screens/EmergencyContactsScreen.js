import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  InputAccessoryView,
  Keyboard,
  Linking,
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

const contactRoles = ['משפחה', 'רופא', 'שכן', 'בית ספר', 'גן', 'חירום', 'אחר'];
const noteAccessoryId = 'emergencyContactsAccessory';

export default function EmergencyContactsScreen({
  contacts,
  onBack,
  onAdd,
  onRemove,
  onEdit,
  initialContact = null,
}) {
  const [name, setName] = useState('');
  const [role, setRole] = useState(contactRoles[0]);
  const [phone, setPhone] = useState('');
  const [secondaryPhone, setSecondaryPhone] = useState('');
  const [notes, setNotes] = useState('');
  const isEditing = Boolean(initialContact);

  useEffect(() => {
    if (!initialContact) {
      setName('');
      setRole(contactRoles[0]);
      setPhone('');
      setSecondaryPhone('');
      setNotes('');
      return;
    }

    setName(initialContact.name || '');
    setRole(initialContact.role || contactRoles[0]);
    setPhone(initialContact.phone || '');
    setSecondaryPhone(initialContact.secondaryPhone || '');
    setNotes(initialContact.notes || '');
  }, [initialContact]);

  const sortedContacts = useMemo(
    () =>
      [...contacts].sort((left, right) => {
        if (left.role !== right.role) {
          return left.role.localeCompare(right.role, 'he');
        }

        return left.name.localeCompare(right.name, 'he');
      }),
    [contacts]
  );

  function dismissKeyboard() {
    Keyboard.dismiss();
  }

  function resetForm() {
    setName('');
    setRole(contactRoles[0]);
    setPhone('');
    setSecondaryPhone('');
    setNotes('');
  }

  function handleSave() {
    dismissKeyboard();

    if (!name.trim()) {
      Alert.alert('חסר שם איש קשר', 'כדי לשמור איש קשר צריך לכתוב שם.');
      return;
    }

    if (!phone.trim()) {
      Alert.alert('חסר מספר טלפון', 'כדי לשמור איש קשר צריך להזין מספר ראשי.');
      return;
    }

    onAdd({
      id: initialContact?.id || String(Date.now()),
      name: name.trim(),
      role,
      phone: phone.trim(),
      secondaryPhone: secondaryPhone.trim(),
      notes: notes.trim(),
      createdAt: initialContact?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    resetForm();
  }

  function handleRemove(contactId) {
    Alert.alert('למחוק את איש הקשר?', 'אפשר תמיד להוסיף אותו מחדש בהמשך.', [
      { text: 'ביטול', style: 'cancel' },
      { text: 'מחיקה', style: 'destructive', onPress: () => onRemove(contactId) },
    ]);
  }

  async function handleCall(phoneNumber) {
    if (!phoneNumber) {
      return;
    }

    try {
      await Linking.openURL(`tel:${phoneNumber}`);
    } catch (error) {
      Alert.alert('לא הצלחנו לפתוח חיוג', 'אפשר לנסות לחייג ידנית דרך המספר השמור.');
    }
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
          <Text style={styles.eyebrow}>אנשי קשר</Text>
          <Text style={styles.title}>{isEditing ? 'עריכת איש קשר' : 'אנשי קשר וחירום'}</Text>
          <Text style={styles.subtitle}>
            מרכזים כאן את כל מי שצריך להיות זמין: משפחה, שכנים, רופאים, מוסדות ואנשי קשר חשובים לבית.
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>אנשי קשר שמורים</Text>
            <Text style={styles.summaryValue}>{contacts.length}</Text>
          </View>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>סוגים שונים</Text>
            <Text style={styles.summaryValue}>{new Set(contacts.map((contact) => contact.role)).size}</Text>
          </View>
        </View>

        <Pressable onPress={dismissKeyboard} style={styles.formCard}>
          <Text style={styles.fieldLabel}>שם איש הקשר *</Text>
          <TextInput
            placeholder="למשל: רופא ילדים"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.fieldLabel}>סוג קשר</Text>
          <View style={styles.chipsWrap}>
            {contactRoles.map((contactRole) => {
              const isSelected = role === contactRole;
              return (
                <Pressable
                  key={contactRole}
                  onPress={() => setRole(contactRole)}
                  style={({ pressed }) => [styles.chip, isSelected && styles.chipSelected, pressed && styles.backPressed]}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{contactRole}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>טלפון ראשי *</Text>
          <TextInput
            keyboardType="phone-pad"
            placeholder="050-0000000"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={phone}
            onChangeText={setPhone}
          />

          <Text style={styles.fieldLabel}>טלפון נוסף</Text>
          <TextInput
            keyboardType="phone-pad"
            placeholder="לא חובה"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={secondaryPhone}
            onChangeText={setSecondaryPhone}
          />

          <Text style={styles.fieldLabel}>הערות</Text>
          <TextInput
            placeholder="שעות זמינות, כתובת או כל מידע חשוב"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, styles.notesInput]}
            textAlign="right"
            value={notes}
            onChangeText={setNotes}
            multiline
            inputAccessoryViewID={Platform.OS === 'ios' ? noteAccessoryId : undefined}
          />

          <Pressable onPress={handleSave} style={({ pressed }) => [styles.addButton, pressed && styles.backPressed]}>
            <Text style={styles.addButtonText}>{isEditing ? 'שמירת שינויים' : 'שמירת איש קשר'}</Text>
          </Pressable>
        </Pressable>

        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>רשימת אנשי הקשר</Text>
          <View style={styles.listCard}>
            {sortedContacts.length === 0 ? (
              <Text style={styles.emptyText}>עדיין לא שמרתם אנשי קשר לבית.</Text>
            ) : (
              sortedContacts.map((contact) => (
                <View key={contact.id} style={styles.contactRow}>
                  <View style={styles.contactActions}>
                    <Pressable onPress={() => onEdit(contact)} style={({ pressed }) => [styles.editButton, pressed && styles.backPressed]}>
                      <Text style={styles.editButtonText}>ערוך</Text>
                    </Pressable>
                    <Pressable onPress={() => handleRemove(contact.id)} style={({ pressed }) => [styles.ghostButton, pressed && styles.backPressed]}>
                      <Text style={styles.ghostButtonText}>מחק</Text>
                    </Pressable>
                    <Pressable onPress={() => handleCall(contact.phone)} style={({ pressed }) => [styles.callButton, pressed && styles.backPressed]}>
                      <Text style={styles.callButtonText}>חיוג</Text>
                    </Pressable>
                  </View>

                  <View style={styles.contactContent}>
                    <Text style={styles.contactTitle}>{contact.name}</Text>
                    <Text style={styles.contactMeta}>{`${contact.role} · ${contact.phone}`}</Text>
                    {contact.secondaryPhone ? <Text style={styles.contactSecondary}>טלפון נוסף: {contact.secondaryPhone}</Text> : null}
                    {contact.notes ? <Text style={styles.contactNotes}>{contact.notes}</Text> : null}
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      {Platform.OS === 'ios' && (
        <InputAccessoryView nativeID={noteAccessoryId}>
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
  backgroundOrbTop: { position: 'absolute', top: -80, left: -30, width: 220, height: 220, borderRadius: 110, backgroundColor: colors.backgroundWarm },
  backgroundOrbBottom: { position: 'absolute', right: -70, bottom: 60, width: 220, height: 220, borderRadius: 110, backgroundColor: colors.backgroundAccent, opacity: 0.7 },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxxl },
  backButton: { alignSelf: 'flex-end', backgroundColor: colors.heroBadge, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, marginBottom: spacing.lg },
  backPressed: { opacity: 0.82 },
  backButtonText: { color: colors.clay, fontSize: 14, fontWeight: '700', textAlign: 'right' },
  heroCard: { backgroundColor: colors.hero, borderRadius: radius.hero, padding: spacing.xl, borderWidth: 1, borderColor: colors.borderSoft, marginBottom: spacing.lg },
  eyebrow: { color: colors.clay, fontSize: 13, fontWeight: '700', textAlign: 'right' },
  title: { marginTop: spacing.sm, color: colors.textPrimary, fontSize: 30, fontWeight: '800', textAlign: 'right' },
  subtitle: { marginTop: spacing.sm, color: colors.textSecondary, fontSize: 15, lineHeight: 23, textAlign: 'right' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', columnGap: spacing.md, marginBottom: spacing.lg },
  summaryTile: { flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.md, alignItems: 'flex-end', ...shadows.soft },
  summaryLabel: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', textAlign: 'right' },
  summaryValue: { marginTop: spacing.sm, color: colors.textPrimary, fontSize: 24, fontWeight: '800', textAlign: 'right' },
  formCard: { backgroundColor: colors.card, borderRadius: radius.hero, padding: spacing.xl, borderWidth: 1, borderColor: colors.borderSoft, ...shadows.card },
  fieldLabel: { marginBottom: spacing.sm, fontSize: 16, fontWeight: '700', color: colors.textPrimary, textAlign: 'right' },
  input: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: 17, color: colors.textPrimary, marginBottom: spacing.lg },
  notesInput: { minHeight: 88, textAlignVertical: 'top' },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: spacing.sm, marginBottom: spacing.lg },
  chip: { backgroundColor: colors.cardMuted, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1, borderColor: colors.borderSoft },
  chipSelected: { backgroundColor: colors.clay, borderColor: colors.clay },
  chipText: { color: colors.textSecondary, fontSize: 14, fontWeight: '600', textAlign: 'right' },
  chipTextSelected: { color: colors.card },
  addButton: { backgroundColor: colors.clay, borderRadius: radius.lg, paddingVertical: spacing.md, alignItems: 'center', justifyContent: 'center' },
  addButtonText: { color: colors.card, fontSize: 17, fontWeight: '800' },
  listSection: { marginTop: spacing.xl },
  sectionTitle: { fontSize: 24, fontWeight: '700', color: colors.textPrimary, textAlign: 'right', marginBottom: spacing.lg },
  listCard: { backgroundColor: colors.card, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.lg },
  emptyText: { color: colors.textMuted, fontSize: 14, textAlign: 'right' },
  contactRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderSoft, columnGap: spacing.md },
  contactContent: { flex: 1, alignItems: 'flex-end' },
  contactTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '700', textAlign: 'right' },
  contactMeta: { marginTop: spacing.xs, color: colors.textSecondary, fontSize: 13, textAlign: 'right' },
  contactSecondary: { marginTop: spacing.xs, color: colors.goldDeep, fontSize: 12, fontWeight: '700', textAlign: 'right' },
  contactNotes: { marginTop: spacing.xs, color: colors.textMuted, fontSize: 12, lineHeight: 18, textAlign: 'right' },
  contactActions: { flexDirection: 'row', alignItems: 'center', columnGap: spacing.sm },
  editButton: { backgroundColor: colors.cardMuted, borderRadius: 999, borderWidth: 1, borderColor: colors.borderSoft, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  editButtonText: { color: colors.clay, fontSize: 12, fontWeight: '700' },
  ghostButton: { backgroundColor: '#F6E5D4', borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  ghostButtonText: { color: colors.terracotta, fontSize: 12, fontWeight: '700' },
  callButton: { backgroundColor: colors.heroBadge, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  callButtonText: { color: colors.clay, fontSize: 12, fontWeight: '700' },
  accessoryBar: { backgroundColor: '#F8EFE4', borderTopWidth: 1, borderTopColor: colors.borderSoft, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, alignItems: 'flex-start' },
  accessoryButton: { backgroundColor: colors.clay, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  accessoryButtonText: { color: colors.card, fontSize: 14, fontWeight: '700' },
});
