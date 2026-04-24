import { useEffect, useState } from 'react';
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

const providerTypes = ['חשמל', 'אינסטלציה', 'גז', 'אינטרנט', 'ועד בית', 'ביטוח', 'עירייה', 'אחר'];
const contactPreferences = ['טלפון', 'ווטסאפ', 'מייל', 'אפליקציה', 'לא משנה'];
const noteAccessoryId = 'providersAccessory';

export default function ServiceProvidersScreen({ providers, onBack, onAdd, onRemove, onEdit, initialProvider = null }) {
  const [name, setName] = useState('');
  const [providerType, setProviderType] = useState(providerTypes[0]);
  const [phone, setPhone] = useState('');
  const [customerNumber, setCustomerNumber] = useState('');
  const [serviceHours, setServiceHours] = useState('');
  const [contactPreference, setContactPreference] = useState(contactPreferences[0]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [notes, setNotes] = useState('');
  const isEditing = Boolean(initialProvider);

  useEffect(() => {
    if (!initialProvider) {
      setName('');
      setProviderType(providerTypes[0]);
      setPhone('');
      setCustomerNumber('');
      setServiceHours('');
      setContactPreference(contactPreferences[0]);
      setIsFavorite(false);
      setNotes('');
      return;
    }

    setName(initialProvider.name || '');
    setProviderType(initialProvider.type || providerTypes[0]);
    setPhone(initialProvider.phone || '');
    setCustomerNumber(initialProvider.customerNumber || '');
    setServiceHours(initialProvider.serviceHours || '');
    setContactPreference(initialProvider.contactPreference || contactPreferences[0]);
    setIsFavorite(initialProvider.isFavorite === true);
    setNotes(initialProvider.notes || '');
  }, [initialProvider]);

  function dismissKeyboard() {
    Keyboard.dismiss();
  }

  function resetForm() {
    setName('');
    setProviderType(providerTypes[0]);
    setPhone('');
    setCustomerNumber('');
    setServiceHours('');
    setContactPreference(contactPreferences[0]);
    setIsFavorite(false);
    setNotes('');
  }

  function handleSave() {
    dismissKeyboard();

    if (!name.trim()) {
      Alert.alert('חסר שם ספק', 'כדי לשמור ספק שירות צריך לכתוב שם.');
      return;
    }

    if (!phone.trim()) {
      Alert.alert('חסר טלפון', 'כדי לשמור ספק שירות צריך להזין מספר טלפון.');
      return;
    }

    onAdd({
      id: initialProvider?.id || String(Date.now()),
      name: name.trim(),
      type: providerType,
      phone: phone.trim(),
      customerNumber: customerNumber.trim(),
      serviceHours: serviceHours.trim(),
      contactPreference,
      isFavorite,
      notes: notes.trim(),
      createdAt: initialProvider?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    resetForm();
  }

  function handleRemove(providerId) {
    Alert.alert('למחוק את הספק?', 'אפשר תמיד להוסיף אותו שוב אחר כך.', [
      { text: 'ביטול', style: 'cancel' },
      { text: 'מחיקה', style: 'destructive', onPress: () => onRemove(providerId) },
    ]);
  }

  async function handleCall(phoneNumber) {
    try {
      await Linking.openURL(`tel:${phoneNumber}`);
    } catch (error) {
      Alert.alert('לא הצלחנו לפתוח חיוג', 'אפשר לנסות לחייג ידנית דרך המספר השמור.');
    }
  }

  const favoriteCount = providers.filter((provider) => provider.isFavorite).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.backgroundOrbTop} />
      <View style={styles.backgroundOrbBottom} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Pressable onPress={onBack} style={({ pressed }) => [styles.backButton, pressed && styles.backPressed]}>
          <Text style={styles.backButtonText}>→ חזרה</Text>
        </Pressable>

        <View style={styles.heroCard}>
          <Text style={styles.eyebrow}>ספקים לבית</Text>
          <Text style={styles.title}>{isEditing ? 'עריכת ספק שירות' : 'ספקי שירות'}</Text>
          <Text style={styles.subtitle}>
            מקום אחד לכל אנשי המקצוע והמוקדים של הבית, כולל מספרי לקוח, שעות שירות ודרך הקשר שנוחה לכם.
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>ספקים שמורים</Text>
            <Text style={styles.summaryValue}>{providers.length}</Text>
          </View>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>מועדפים בבית</Text>
            <Text style={styles.summaryValue}>{favoriteCount}</Text>
          </View>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>סוגים שונים</Text>
            <Text style={styles.summaryValue}>{new Set(providers.map((provider) => provider.type)).size}</Text>
          </View>
        </View>

        <Pressable onPress={dismissKeyboard} style={styles.formCard}>
          <Text style={styles.fieldLabel}>שם הספק *</Text>
          <TextInput
            placeholder="למשל: יוסי אינסטלציה"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.fieldLabel}>סוג ספק</Text>
          <View style={styles.chipsWrap}>
            {providerTypes.map((type) => {
              const isSelected = providerType === type;
              return (
                <Pressable
                  key={type}
                  onPress={() => setProviderType(type)}
                  style={({ pressed }) => [styles.chip, isSelected && styles.chipSelected, pressed && styles.backPressed]}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{type}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>טלפון *</Text>
          <TextInput
            keyboardType="phone-pad"
            placeholder="050-0000000"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={phone}
            onChangeText={setPhone}
          />

          <Text style={styles.fieldLabel}>מספר לקוח / מנוי</Text>
          <TextInput
            placeholder="לא חובה"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={customerNumber}
            onChangeText={setCustomerNumber}
          />

          <Text style={styles.fieldLabel}>שעות שירות</Text>
          <TextInput
            placeholder="למשל: א-ה 08:00-17:00"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={serviceHours}
            onChangeText={setServiceHours}
          />

          <Text style={styles.fieldLabel}>דרך קשר מועדפת</Text>
          <View style={styles.chipsWrap}>
            {contactPreferences.map((preference) => {
              const isSelected = contactPreference === preference;
              return (
                <Pressable
                  key={preference}
                  onPress={() => setContactPreference(preference)}
                  style={({ pressed }) => [styles.chip, isSelected && styles.chipSelected, pressed && styles.backPressed]}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{preference}</Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable onPress={() => setIsFavorite((current) => !current)} style={({ pressed }) => [styles.favoriteRow, isFavorite && styles.favoriteRowSelected, pressed && styles.backPressed]}>
            <Text style={[styles.favoriteRowText, isFavorite && styles.favoriteRowTextSelected]}>
              {isFavorite ? 'מסומן כספק מועדף לבית' : 'סמן כספק מועדף לבית'}
            </Text>
          </Pressable>

          <Text style={styles.fieldLabel}>הערה</Text>
          <TextInput
            placeholder="למשל: זמין גם בווטסאפ"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, styles.notesInput]}
            textAlign="right"
            value={notes}
            onChangeText={setNotes}
            multiline
            inputAccessoryViewID={Platform.OS === 'ios' ? noteAccessoryId : undefined}
          />

          <Pressable onPress={handleSave} style={({ pressed }) => [styles.addButton, pressed && styles.backPressed]}>
            <Text style={styles.addButtonText}>{isEditing ? 'שמירת שינויים' : 'הוספת ספק שירות'}</Text>
          </Pressable>
        </Pressable>

        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>הרשימה של הבית</Text>
          <View style={styles.listCard}>
            {providers.length === 0 ? (
              <Text style={styles.emptyText}>עדיין לא שמרתם ספקי שירות.</Text>
            ) : (
              providers.map((provider) => (
                <View key={provider.id} style={styles.providerRow}>
                  <View style={styles.providerActions}>
                    <Pressable onPress={() => onEdit(provider)} style={({ pressed }) => [styles.editButton, pressed && styles.backPressed]}>
                      <Text style={styles.editButtonText}>ערוך</Text>
                    </Pressable>
                    <Pressable onPress={() => handleRemove(provider.id)} style={({ pressed }) => [styles.ghostButton, pressed && styles.backPressed]}>
                      <Text style={styles.ghostButtonText}>מחק</Text>
                    </Pressable>
                    <Pressable onPress={() => handleCall(provider.phone)} style={({ pressed }) => [styles.callButton, pressed && styles.backPressed]}>
                      <Text style={styles.callButtonText}>חיוג</Text>
                    </Pressable>
                  </View>

                  <View style={styles.providerContent}>
                    <View style={styles.providerTitleRow}>
                      {provider.isFavorite ? <Text style={styles.favoriteBadge}>מועדף</Text> : null}
                      <Text style={styles.providerTitle}>{provider.name}</Text>
                    </View>
                    <Text style={styles.providerMeta}>{`${provider.type} · ${provider.phone}`}</Text>
                    {provider.customerNumber ? <Text style={styles.providerMeta}>מספר לקוח: {provider.customerNumber}</Text> : null}
                    {provider.serviceHours ? <Text style={styles.providerMeta}>שעות: {provider.serviceHours}</Text> : null}
                    {provider.contactPreference ? <Text style={styles.providerMeta}>עדיף דרך: {provider.contactPreference}</Text> : null}
                    {provider.notes ? <Text style={styles.providerNotes}>{provider.notes}</Text> : null}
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
  backgroundOrbTop: { position: 'absolute', top: -80, right: -40, width: 220, height: 220, borderRadius: 110, backgroundColor: colors.backgroundWarm },
  backgroundOrbBottom: { position: 'absolute', left: -70, bottom: 60, width: 220, height: 220, borderRadius: 110, backgroundColor: colors.backgroundAccent, opacity: 0.65 },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxxl },
  backButton: { alignSelf: 'flex-end', backgroundColor: colors.heroBadge, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, marginBottom: spacing.lg },
  backButtonText: { color: colors.clay, fontSize: 14, fontWeight: '700', textAlign: 'right' },
  backPressed: { opacity: 0.82 },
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
  input: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: 18, color: colors.textPrimary, marginBottom: spacing.lg },
  notesInput: { minHeight: 88, textAlignVertical: 'top' },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: spacing.sm, marginBottom: spacing.lg },
  chip: { backgroundColor: colors.cardMuted, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1, borderColor: colors.borderSoft },
  chipSelected: { backgroundColor: colors.clay, borderColor: colors.clay },
  chipText: { color: colors.textSecondary, fontSize: 14, fontWeight: '600', textAlign: 'right' },
  chipTextSelected: { color: colors.card },
  favoriteRow: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, paddingHorizontal: spacing.md, paddingVertical: spacing.md, marginBottom: spacing.lg, alignItems: 'flex-end' },
  favoriteRowSelected: { backgroundColor: colors.heroBadge, borderColor: colors.clay },
  favoriteRowText: { color: colors.textSecondary, fontSize: 14, fontWeight: '700', textAlign: 'right' },
  favoriteRowTextSelected: { color: colors.clay },
  addButton: { backgroundColor: colors.clay, borderRadius: radius.lg, paddingVertical: spacing.md, alignItems: 'center', justifyContent: 'center' },
  addButtonText: { color: colors.card, fontSize: 17, fontWeight: '800' },
  listSection: { marginTop: spacing.xl },
  sectionTitle: { fontSize: 24, fontWeight: '700', color: colors.textPrimary, textAlign: 'right', marginBottom: spacing.lg },
  listCard: { backgroundColor: colors.card, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.lg },
  emptyText: { color: colors.textMuted, fontSize: 14, textAlign: 'right' },
  providerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderSoft, columnGap: spacing.md },
  providerContent: { flex: 1, alignItems: 'flex-end' },
  providerTitleRow: { flexDirection: 'row', alignItems: 'center', columnGap: spacing.sm },
  providerTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '700', textAlign: 'right' },
  providerMeta: { marginTop: spacing.xs, color: colors.textSecondary, fontSize: 13, textAlign: 'right' },
  providerNotes: { marginTop: spacing.xs, color: colors.textMuted, fontSize: 12, lineHeight: 18, textAlign: 'right' },
  providerActions: { flexDirection: 'row', alignItems: 'center', columnGap: spacing.sm },
  editButton: { backgroundColor: colors.cardMuted, borderRadius: 999, borderWidth: 1, borderColor: colors.borderSoft, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  editButtonText: { color: colors.clay, fontSize: 12, fontWeight: '700' },
  callButton: { backgroundColor: colors.heroBadge, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  callButtonText: { color: colors.clay, fontSize: 12, fontWeight: '700' },
  ghostButton: { backgroundColor: '#F6E5D4', borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  ghostButtonText: { color: colors.terracotta, fontSize: 12, fontWeight: '700' },
  favoriteBadge: { backgroundColor: colors.heroBadge, color: colors.clay, fontSize: 11, fontWeight: '700', borderRadius: 999, overflow: 'hidden', paddingHorizontal: spacing.sm, paddingVertical: 3 },
  accessoryBar: { backgroundColor: '#F8EFE4', borderTopWidth: 1, borderTopColor: colors.borderSoft, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, alignItems: 'flex-start' },
  accessoryButton: { backgroundColor: colors.clay, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  accessoryButtonText: { color: colors.card, fontSize: 14, fontWeight: '700' },
});
