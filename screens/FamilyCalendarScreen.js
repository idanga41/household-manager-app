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

const eventTypes = ['משפחה', 'ילדים', 'בית ספר', 'בריאות', 'סידורים', 'אחר'];
const noteAccessoryId = 'calendarAccessory';

function formatDisplayDate(dateText) {
  if (!dateText) {
    return 'ללא תאריך';
  }

  const parsed = new Date(dateText);

  if (Number.isNaN(parsed.getTime())) {
    return dateText;
  }

  return new Intl.DateTimeFormat('he-IL', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  }).format(parsed);
}

function formatDateValue(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return formatDateValue(new Date());
  }

  return new Intl.DateTimeFormat('en-CA').format(date);
}

function formatDateLabel(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return 'בחירת תאריך';
  }

  return new Intl.DateTimeFormat('he-IL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

function formatTimeValue(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return formatTimeValue(new Date());
  }

  return new Intl.DateTimeFormat('he-IL', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

function mergeTimeIntoDate(baseDate, timeSource) {
  const merged = new Date(baseDate instanceof Date && !Number.isNaN(baseDate.getTime()) ? baseDate : new Date());
  const safeTime = timeSource instanceof Date && !Number.isNaN(timeSource.getTime()) ? timeSource : new Date();
  merged.setHours(safeTime.getHours(), safeTime.getMinutes(), 0, 0);
  return merged;
}

function parseStoredDate(dateString) {
  if (typeof dateString !== 'string' || !dateString.trim()) {
    return new Date();
  }

  const parsed = new Date(dateString);

  if (!Number.isNaN(parsed.getTime())) {
    return parsed;
  }

  return new Date();
}

function parseStoredTime(timeString) {
  const fallback = new Date();

  if (typeof timeString !== 'string' || !timeString.trim()) {
    return fallback;
  }

  const match = timeString.match(/(\d{1,2}):(\d{2})/);

  if (!match) {
    return fallback;
  }

  const nextDate = new Date();
  nextDate.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return nextDate;
}

function buildMemberOptions(householdMembers) {
  const names = householdMembers.map((member) => member.name).filter(Boolean);
  return ['כל הבית', ...names];
}

export default function FamilyCalendarScreen({
  events,
  householdMembers,
  onBack,
  onAdd,
  onRemove,
  onEdit,
  initialEvent = null,
}) {
  const memberOptions = useMemo(() => buildMemberOptions(householdMembers), [householdMembers]);
  const [title, setTitle] = useState('');
  const [eventType, setEventType] = useState(eventTypes[0]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [assignedTo, setAssignedTo] = useState(memberOptions[0]);
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [pickerMode, setPickerMode] = useState(null);
  const isEditing = Boolean(initialEvent);

  useEffect(() => {
    if (!initialEvent) {
      setTitle('');
      setEventType(eventTypes[0]);
      setSelectedDate(new Date());
      setSelectedTime(new Date());
      setAssignedTo(memberOptions[0] || 'כל הבית');
      setLocation('');
      setNotes('');
      setPickerMode(null);
      return;
    }

    setTitle(initialEvent.title || '');
    setEventType(initialEvent.type || eventTypes[0]);
    setSelectedDate(parseStoredDate(initialEvent.date));
    setSelectedTime(parseStoredTime(initialEvent.time));
    setAssignedTo(initialEvent.assignedTo || memberOptions[0] || 'כל הבית');
    setLocation(initialEvent.location || '');
    setNotes(initialEvent.notes || '');
    setPickerMode(null);
  }, [initialEvent, memberOptions]);

  const sortedEvents = useMemo(
    () =>
      [...events].sort((left, right) => {
        const leftDate = new Date(`${left.date || ''}T${left.time || '00:00'}`);
        const rightDate = new Date(`${right.date || ''}T${right.time || '00:00'}`);

        if (Number.isNaN(leftDate.getTime()) && Number.isNaN(rightDate.getTime())) {
          return 0;
        }

        if (Number.isNaN(leftDate.getTime())) {
          return 1;
        }

        if (Number.isNaN(rightDate.getTime())) {
          return -1;
        }

        return leftDate.getTime() - rightDate.getTime();
      }),
    [events]
  );

  const dateValue = useMemo(() => formatDateValue(selectedDate), [selectedDate]);
  const dateLabel = useMemo(() => formatDateLabel(selectedDate), [selectedDate]);
  const timeValue = useMemo(() => formatTimeValue(selectedTime), [selectedTime]);

  function dismissKeyboard() {
    Keyboard.dismiss();
  }

  function resetForm() {
    setTitle('');
    setEventType(eventTypes[0]);
    setSelectedDate(new Date());
    setSelectedTime(new Date());
    setAssignedTo(memberOptions[0] || 'כל הבית');
    setLocation('');
    setNotes('');
    setPickerMode(null);
  }

  function openPicker(mode) {
    dismissKeyboard();
    setPickerMode(mode);
  }

  function handlePickerChange(event, nextValue) {
    if (Platform.OS === 'android') {
      setPickerMode(null);
    }

    if (event?.type === 'dismissed' || !nextValue) {
      return;
    }

    if (pickerMode === 'date') {
      setSelectedDate(nextValue);
      return;
    }

    setSelectedTime(nextValue);
  }

  function handleSave() {
    dismissKeyboard();

    if (!title.trim()) {
      Alert.alert('חסר שם לאירוע', 'כדי לשמור אירוע בלוח צריך לכתוב כותרת.');
      return;
    }

    onAdd({
      id: initialEvent?.id || String(Date.now()),
      title: title.trim(),
      type: eventType,
      date: dateValue,
      time: timeValue,
      assignedTo,
      location: location.trim(),
      notes: notes.trim(),
      scheduledAt: mergeTimeIntoDate(selectedDate, selectedTime).toISOString(),
      createdAt: initialEvent?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    resetForm();
  }

  function handleRemove(eventId) {
    Alert.alert('למחוק את האירוע?', 'אפשר להוסיף אותו שוב אחר כך אם צריך.', [
      { text: 'ביטול', style: 'cancel' },
      { text: 'מחיקה', style: 'destructive', onPress: () => onRemove(eventId) },
    ]);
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
          <Text style={styles.eyebrow}>לוח משפחתי</Text>
          <Text style={styles.title}>{isEditing ? 'עריכת אירוע משפחתי' : 'היומן של הבית'}</Text>
          <Text style={styles.subtitle}>
            מרכזים כאן אירועים, סידורים, ימי הורים, פגישות משפחתיות וכל מה שחשוב לראות במקום אחד.
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>אירועים בלוח</Text>
            <Text style={styles.summaryValue}>{events.length}</Text>
          </View>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>בני בית בלוח</Text>
            <Text style={styles.summaryValue}>{householdMembers.length}</Text>
          </View>
        </View>

        <Pressable onPress={dismissKeyboard} style={styles.formCard}>
          <Text style={styles.fieldLabel}>שם האירוע *</Text>
          <TextInput
            placeholder="למשל: אספת הורים"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.fieldLabel}>סוג אירוע</Text>
          <View style={styles.chipsWrap}>
            {eventTypes.map((type) => {
              const isSelected = eventType === type;
              return (
                <Pressable
                  key={type}
                  onPress={() => setEventType(type)}
                  style={({ pressed }) => [styles.chip, isSelected && styles.chipSelected, pressed && styles.backPressed]}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{type}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>תאריך *</Text>
          <Pressable onPress={() => openPicker('date')} style={({ pressed }) => [styles.pickerField, pressed && styles.backPressed]}>
            <Text style={styles.pickerFieldText}>{dateLabel}</Text>
          </Pressable>

          {pickerMode === 'date' && Platform.OS === 'ios' ? (
            <View style={styles.inlinePickerCard}>
              <View style={styles.inlinePickerHeader}>
                <Pressable onPress={() => setPickerMode(null)} style={styles.inlinePickerDone}>
                  <Text style={styles.inlinePickerDoneText}>סיום</Text>
                </Pressable>
                <Text style={styles.pickerTitle}>בחירת תאריך</Text>
              </View>
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display="spinner"
                onChange={handlePickerChange}
                textColor={colors.textPrimary}
                themeVariant="light"
              />
            </View>
          ) : null}

          <Text style={styles.fieldLabel}>שעה</Text>
          <Pressable onPress={() => openPicker('time')} style={({ pressed }) => [styles.pickerField, pressed && styles.backPressed]}>
            <Text style={styles.pickerFieldText}>{timeValue}</Text>
          </Pressable>

          {pickerMode === 'time' && Platform.OS === 'ios' ? (
            <View style={styles.inlinePickerCard}>
              <View style={styles.inlinePickerHeader}>
                <Pressable onPress={() => setPickerMode(null)} style={styles.inlinePickerDone}>
                  <Text style={styles.inlinePickerDoneText}>סיום</Text>
                </Pressable>
                <Text style={styles.pickerTitle}>בחירת שעה</Text>
              </View>
              <DateTimePicker
                value={selectedTime}
                mode="time"
                display="spinner"
                onChange={handlePickerChange}
                textColor={colors.textPrimary}
                themeVariant="light"
                is24Hour
              />
            </View>
          ) : null}

          {pickerMode && Platform.OS === 'android' ? (
            <DateTimePicker
              value={pickerMode === 'date' ? selectedDate : selectedTime}
              mode={pickerMode}
              display="default"
              onChange={handlePickerChange}
              is24Hour
            />
          ) : null}

          <Text style={styles.fieldLabel}>למי זה שייך?</Text>
          <View style={styles.chipsWrap}>
            {memberOptions.map((memberName) => {
              const isSelected = assignedTo === memberName;
              return (
                <Pressable
                  key={memberName}
                  onPress={() => setAssignedTo(memberName)}
                  style={({ pressed }) => [styles.chip, isSelected && styles.chipSelected, pressed && styles.backPressed]}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{memberName}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>מיקום</Text>
          <TextInput
            placeholder="למשל: בית הספר"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={location}
            onChangeText={setLocation}
          />

          <Text style={styles.fieldLabel}>הערות</Text>
          <TextInput
            placeholder="מה חשוב לזכור?"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, styles.notesInput]}
            textAlign="right"
            value={notes}
            onChangeText={setNotes}
            multiline
            inputAccessoryViewID={Platform.OS === 'ios' ? noteAccessoryId : undefined}
          />

          <Pressable onPress={handleSave} style={({ pressed }) => [styles.addButton, pressed && styles.backPressed]}>
            <Text style={styles.addButtonText}>{isEditing ? 'שמירת שינויים' : 'שמירת אירוע'}</Text>
          </Pressable>
        </Pressable>

        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>אירועים קרובים</Text>
          <View style={styles.listCard}>
            {sortedEvents.length === 0 ? (
              <Text style={styles.emptyText}>עדיין לא נוספו אירועים ללוח.</Text>
            ) : (
              sortedEvents.map((event) => (
                <View key={event.id} style={styles.eventRow}>
                  <View style={styles.eventActions}>
                    <Pressable onPress={() => onEdit(event)} style={({ pressed }) => [styles.editButton, pressed && styles.backPressed]}>
                      <Text style={styles.editButtonText}>ערוך</Text>
                    </Pressable>
                    <Pressable onPress={() => handleRemove(event.id)} style={({ pressed }) => [styles.ghostButton, pressed && styles.backPressed]}>
                      <Text style={styles.ghostButtonText}>מחק</Text>
                    </Pressable>
                  </View>

                  <View style={styles.eventContent}>
                    <Text style={styles.eventTitle}>{event.title}</Text>
                    <Text style={styles.eventMeta}>{[event.type, event.assignedTo, event.location || null].filter(Boolean).join(' · ')}</Text>
                    <Text style={styles.eventWhen}>{[formatDisplayDate(event.date), event.time || null].filter(Boolean).join(' · ')}</Text>
                    {event.notes ? <Text style={styles.eventNotes}>{event.notes}</Text> : null}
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
  backgroundOrbTop: { position: 'absolute', top: -80, right: -30, width: 220, height: 220, borderRadius: 110, backgroundColor: colors.backgroundWarm },
  backgroundOrbBottom: { position: 'absolute', left: -70, bottom: 60, width: 220, height: 220, borderRadius: 110, backgroundColor: colors.backgroundAccent, opacity: 0.7 },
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
  pickerField: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, paddingHorizontal: spacing.md, paddingVertical: spacing.md, marginBottom: spacing.lg, alignItems: 'flex-end' },
  pickerFieldText: { color: colors.textPrimary, fontSize: 17, textAlign: 'right' },
  inlinePickerCard: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, overflow: 'hidden', marginBottom: spacing.lg },
  inlinePickerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.md, paddingTop: spacing.md },
  inlinePickerDone: { backgroundColor: colors.heroBadge, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  inlinePickerDoneText: { color: colors.clay, fontSize: 12, fontWeight: '700' },
  pickerTitle: { color: colors.textPrimary, fontSize: 14, fontWeight: '700', textAlign: 'right' },
  addButton: { backgroundColor: colors.clay, borderRadius: radius.lg, paddingVertical: spacing.md, alignItems: 'center', justifyContent: 'center' },
  addButtonText: { color: colors.card, fontSize: 17, fontWeight: '800' },
  listSection: { marginTop: spacing.xl },
  sectionTitle: { fontSize: 24, fontWeight: '700', color: colors.textPrimary, textAlign: 'right', marginBottom: spacing.lg },
  listCard: { backgroundColor: colors.card, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.lg },
  emptyText: { color: colors.textMuted, fontSize: 14, textAlign: 'right' },
  eventRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderSoft, columnGap: spacing.md },
  eventContent: { flex: 1, alignItems: 'flex-end' },
  eventTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '700', textAlign: 'right' },
  eventMeta: { marginTop: spacing.xs, color: colors.textSecondary, fontSize: 13, textAlign: 'right' },
  eventWhen: { marginTop: spacing.xs, color: colors.goldDeep, fontSize: 12, fontWeight: '700', textAlign: 'right' },
  eventNotes: { marginTop: spacing.xs, color: colors.textMuted, fontSize: 12, lineHeight: 18, textAlign: 'right' },
  eventActions: { flexDirection: 'row', alignItems: 'center', columnGap: spacing.sm },
  editButton: { backgroundColor: colors.cardMuted, borderRadius: 999, borderWidth: 1, borderColor: colors.borderSoft, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  editButtonText: { color: colors.clay, fontSize: 12, fontWeight: '700' },
  ghostButton: { backgroundColor: '#F6E5D4', borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  ghostButtonText: { color: colors.terracotta, fontSize: 12, fontWeight: '700' },
  accessoryBar: { backgroundColor: '#F8EFE4', borderTopWidth: 1, borderTopColor: colors.borderSoft, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, alignItems: 'flex-start' },
  accessoryButton: { backgroundColor: colors.clay, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  accessoryButtonText: { color: colors.card, fontSize: 14, fontWeight: '700' },
});
