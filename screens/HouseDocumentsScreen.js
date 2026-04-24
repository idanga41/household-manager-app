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

const documentTypes = ['חוזה', 'ביטוח', 'אחריות', 'חשבון', 'אישור', 'מסמך אחר'];
const noteAccessoryId = 'documentsAccessory';

function formatDateDisplay(dateText) {
  if (!dateText) {
    return 'ללא תאריך';
  }

  const parsed = new Date(dateText);

  if (Number.isNaN(parsed.getTime())) {
    return dateText;
  }

  return new Intl.DateTimeFormat('he-IL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(parsed);
}

function daysUntil(dateText) {
  if (!dateText) {
    return null;
  }

  const parsed = new Date(dateText);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function HouseDocumentsScreen({
  documents,
  onBack,
  onAdd,
  onRemove,
  onEdit,
  initialDocument = null,
}) {
  const [title, setTitle] = useState('');
  const [documentType, setDocumentType] = useState(documentTypes[0]);
  const [issuer, setIssuer] = useState('');
  const [documentNumber, setDocumentNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [documentLink, setDocumentLink] = useState('');
  const [notes, setNotes] = useState('');
  const isEditing = Boolean(initialDocument);

  useEffect(() => {
    if (!initialDocument) {
      setTitle('');
      setDocumentType(documentTypes[0]);
      setIssuer('');
      setDocumentNumber('');
      setExpiryDate('');
      setDocumentLink('');
      setNotes('');
      return;
    }

    setTitle(initialDocument.title || '');
    setDocumentType(initialDocument.type || documentTypes[0]);
    setIssuer(initialDocument.issuer || '');
    setDocumentNumber(initialDocument.documentNumber || '');
    setExpiryDate(initialDocument.expiryDate || '');
    setDocumentLink(initialDocument.documentLink || '');
    setNotes(initialDocument.notes || '');
  }, [initialDocument]);

  const sortedDocuments = useMemo(
    () =>
      [...documents].sort((left, right) => {
        const leftDays = daysUntil(left.expiryDate);
        const rightDays = daysUntil(right.expiryDate);

        if (leftDays === null && rightDays === null) {
          return 0;
        }

        if (leftDays === null) {
          return 1;
        }

        if (rightDays === null) {
          return -1;
        }

        return leftDays - rightDays;
      }),
    [documents]
  );

  const expiringSoonCount = documents.filter((document) => {
    const days = daysUntil(document.expiryDate);
    return days !== null && days <= 30;
  }).length;

  function dismissKeyboard() {
    Keyboard.dismiss();
  }

  function resetForm() {
    setTitle('');
    setDocumentType(documentTypes[0]);
    setIssuer('');
    setDocumentNumber('');
    setExpiryDate('');
    setDocumentLink('');
    setNotes('');
  }

  function handleSave() {
    dismissKeyboard();

    if (!title.trim()) {
      Alert.alert('חסר שם למסמך', 'כדי לשמור מסמך בית צריך לכתוב כותרת ברורה.');
      return;
    }

    onAdd({
      id: initialDocument?.id || String(Date.now()),
      title: title.trim(),
      type: documentType,
      issuer: issuer.trim(),
      documentNumber: documentNumber.trim(),
      expiryDate: expiryDate.trim(),
      documentLink: documentLink.trim(),
      notes: notes.trim(),
      createdAt: initialDocument?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    resetForm();
  }

  function handleRemove(documentId) {
    Alert.alert('למחוק את המסמך?', 'אפשר תמיד להוסיף אותו מחדש אחר כך.', [
      { text: 'ביטול', style: 'cancel' },
      { text: 'מחיקה', style: 'destructive', onPress: () => onRemove(documentId) },
    ]);
  }

  async function handleOpenLink(link) {
    if (!link) {
      return;
    }

    try {
      await Linking.openURL(link);
    } catch (error) {
      Alert.alert('לא הצלחנו לפתוח את הקישור', 'אפשר להעתיק את הקישור ידנית או לבדוק שהוא תקין.');
    }
  }

  function getExpiryText(document) {
    const days = daysUntil(document.expiryDate);

    if (days === null) {
      return 'ללא תאריך תפוגה';
    }

    if (days < 0) {
      return `פג לפני ${Math.abs(days)} ימים`;
    }

    if (days === 0) {
      return 'פג היום';
    }

    return `עוד ${days} ימים`;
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
          <Text style={styles.eyebrow}>מסמכי בית</Text>
          <Text style={styles.title}>{isEditing ? 'עריכת מסמך בית' : 'מרכז מסמכי הבית'}</Text>
          <Text style={styles.subtitle}>
            מקום אחד לחוזים, פוליסות, אחריות, חשבונות וקישורים למסמכים חשובים שלא כדאי לחפש ברגע האחרון.
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>מסמכים שמורים</Text>
            <Text style={styles.summaryValue}>{documents.length}</Text>
          </View>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>דורשים תשומת לב</Text>
            <Text style={styles.summaryValue}>{expiringSoonCount}</Text>
          </View>
        </View>

        <Pressable onPress={dismissKeyboard} style={styles.formCard}>
          <Text style={styles.fieldLabel}>כותרת מסמך *</Text>
          <TextInput
            placeholder="למשל: ביטוח דירה"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.fieldLabel}>סוג מסמך</Text>
          <View style={styles.chipsWrap}>
            {documentTypes.map((type) => {
              const isSelected = documentType === type;
              return (
                <Pressable
                  key={type}
                  onPress={() => setDocumentType(type)}
                  style={({ pressed }) => [styles.chip, isSelected && styles.chipSelected, pressed && styles.backPressed]}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{type}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>גורם מנפיק</Text>
          <TextInput
            placeholder="למשל: חברת ביטוח"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={issuer}
            onChangeText={setIssuer}
          />

          <Text style={styles.fieldLabel}>מספר מסמך / לקוח</Text>
          <TextInput
            placeholder="לא חובה"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={documentNumber}
            onChangeText={setDocumentNumber}
          />

          <Text style={styles.fieldLabel}>תוקף / תאריך חשוב</Text>
          <TextInput
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={expiryDate}
            onChangeText={setExpiryDate}
          />

          <Text style={styles.fieldLabel}>קישור למסמך דיגיטלי</Text>
          <TextInput
            placeholder="https://..."
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={documentLink}
            onChangeText={setDocumentLink}
            autoCapitalize="none"
          />

          <Text style={styles.fieldLabel}>הערות</Text>
          <TextInput
            placeholder="מה חשוב לזכור על המסמך?"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, styles.notesInput]}
            textAlign="right"
            value={notes}
            onChangeText={setNotes}
            multiline
            inputAccessoryViewID={Platform.OS === 'ios' ? noteAccessoryId : undefined}
          />

          <Pressable onPress={handleSave} style={({ pressed }) => [styles.addButton, pressed && styles.backPressed]}>
            <Text style={styles.addButtonText}>{isEditing ? 'שמירת שינויים' : 'שמירת מסמך'}</Text>
          </Pressable>
        </Pressable>

        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>מסמכים חשובים בבית</Text>
          <View style={styles.listCard}>
            {sortedDocuments.length === 0 ? (
              <Text style={styles.emptyText}>עדיין לא שמרתם מסמכי בית.</Text>
            ) : (
              sortedDocuments.map((document) => (
                <View key={document.id} style={styles.documentRow}>
                  <View style={styles.documentActions}>
                    <Pressable onPress={() => onEdit(document)} style={({ pressed }) => [styles.editButton, pressed && styles.backPressed]}>
                      <Text style={styles.editButtonText}>ערוך</Text>
                    </Pressable>
                    <Pressable onPress={() => handleRemove(document.id)} style={({ pressed }) => [styles.ghostButton, pressed && styles.backPressed]}>
                      <Text style={styles.ghostButtonText}>מחק</Text>
                    </Pressable>
                    {document.documentLink ? (
                      <Pressable onPress={() => handleOpenLink(document.documentLink)} style={({ pressed }) => [styles.openButton, pressed && styles.backPressed]}>
                        <Text style={styles.openButtonText}>פתח</Text>
                      </Pressable>
                    ) : null}
                  </View>

                  <View style={styles.documentContent}>
                    <Text style={styles.documentTitle}>{document.title}</Text>
                    <Text style={styles.documentMeta}>
                      {[document.type, document.issuer || null].filter(Boolean).join(' · ')}
                    </Text>
                    <Text style={styles.documentExpiry}>
                      {document.expiryDate ? `${formatDateDisplay(document.expiryDate)} · ${getExpiryText(document)}` : 'ללא תאריך חשוב'}
                    </Text>
                    {document.notes ? <Text style={styles.documentNotes}>{document.notes}</Text> : null}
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
  documentRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderSoft, columnGap: spacing.md },
  documentContent: { flex: 1, alignItems: 'flex-end' },
  documentTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '700', textAlign: 'right' },
  documentMeta: { marginTop: spacing.xs, color: colors.textSecondary, fontSize: 13, textAlign: 'right' },
  documentExpiry: { marginTop: spacing.xs, color: colors.goldDeep, fontSize: 12, fontWeight: '700', textAlign: 'right' },
  documentNotes: { marginTop: spacing.xs, color: colors.textMuted, fontSize: 12, lineHeight: 18, textAlign: 'right' },
  documentActions: { flexDirection: 'row', alignItems: 'center', columnGap: spacing.sm },
  editButton: { backgroundColor: colors.cardMuted, borderRadius: 999, borderWidth: 1, borderColor: colors.borderSoft, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  editButtonText: { color: colors.clay, fontSize: 12, fontWeight: '700' },
  ghostButton: { backgroundColor: '#F6E5D4', borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  ghostButtonText: { color: colors.terracotta, fontSize: 12, fontWeight: '700' },
  openButton: { backgroundColor: colors.heroBadge, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  openButtonText: { color: colors.clay, fontSize: 12, fontWeight: '700' },
  accessoryBar: { backgroundColor: '#F8EFE4', borderTopWidth: 1, borderTopColor: colors.borderSoft, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, alignItems: 'flex-start' },
  accessoryButton: { backgroundColor: colors.clay, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  accessoryButtonText: { color: colors.card, fontSize: 14, fontWeight: '700' },
});
