import { useEffect, useMemo, useRef, useState } from 'react';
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

const fallbackAssignees = ['אני', 'כולם'];
const fallbackCategories = ['מטבח', 'כביסה', 'סידורים', 'ניקיון', 'כללי'];
const weekdays = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
const taskTypes = [
  { key: 'one-time', label: 'חד פעמית' },
  { key: 'recurring', label: 'קבועה' },
];
const recurringFrequencies = ['יומי', 'פעמיים בשבוע', 'שלוש פעמים בשבוע', 'שבועי'];
const reminderOptions = ['בזמן', '15 דקות לפני', '30 דקות לפני', 'שעה לפני', 'יום לפני'];
const notesAccessoryId = 'tasksAccessory';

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
  merged.setHours(timeSource.getHours(), timeSource.getMinutes(), 0, 0);
  return merged;
}

function parseStoredDate(dateString) {
  if (!dateString || typeof dateString !== 'string') {
    return new Date();
  }

  const [day, month, year] = dateString.split('/').map((value) => Number(value));

  if (!day || !month || !year) {
    return new Date();
  }

  const nextDate = new Date();
  nextDate.setFullYear(year, month - 1, day);
  nextDate.setHours(12, 0, 0, 0);
  return Number.isNaN(nextDate.getTime()) ? new Date() : nextDate;
}

function parseStoredTime(timeString) {
  const nextTime = new Date();
  nextTime.setSeconds(0, 0);

  if (!timeString || typeof timeString !== 'string') {
    nextTime.setHours(18, 0, 0, 0);
    return nextTime;
  }

  const [hour, minute] = timeString.split(':').map((value) => Number(value));

  if (Number.isNaN(hour) || Number.isNaN(minute)) {
    nextTime.setHours(18, 0, 0, 0);
    return nextTime;
  }

  nextTime.setHours(hour, minute, 0, 0);
  return nextTime;
}

function getNotificationStatusText(task) {
  switch (task.notificationState) {
    case 'scheduled':
      return 'תזכורת פעילה';
    case 'permission_denied':
      return 'אין הרשאת התראות';
    case 'expo_go_not_supported':
      return 'התראות יעבדו ב-development build';
    case 'in_past':
      return 'זמן התזכורת כבר עבר';
    case 'pending_supported_schedule':
      return 'חסר מידע לתזכורת';
    case 'error':
      return 'יש תקלה זמנית בהתראות';
    default:
      return null;
  }
}

function getRequiredDaysCount(frequency) {
  switch (frequency) {
    case 'שבועי':
      return 1;
    case 'פעמיים בשבוע':
      return 2;
    case 'שלוש פעמים בשבוע':
      return 3;
    default:
      return 0;
  }
}

function buildScheduleText(task) {
  if (task.type === 'recurring') {
    const days = Array.isArray(task.weekdays) && task.weekdays.length > 0 ? ` · ${task.weekdays.join(', ')}` : '';
    return `${task.frequency}${days} · ${task.time} · ${task.reminder}`;
  }

  return `${task.date} · ${task.time} · ${task.reminder}`;
}

function RequiredLabel({ children }) {
  return (
    <Text style={styles.fieldLabel}>
      <Text style={styles.requiredMark}>*</Text>
      {children}
    </Text>
  );
}

export default function TasksScreen({
  tasks,
  householdMembers = [],
  categories = fallbackCategories,
  onBack,
  onAdd,
  onToggle,
  onRemove,
  onEdit,
  initialTask = null,
}) {
  const assignees = useMemo(() => {
    const dynamicMembers = householdMembers.map((member) => member.name);
    const nextAssignees = [...dynamicMembers, 'כולם'];
    return nextAssignees.length > 0 ? nextAssignees : fallbackAssignees;
  }, [householdMembers]);
  const taskCategories = categories.length > 0 ? categories : fallbackCategories;

  const [title, setTitle] = useState('');
  const [selectedAssignee, setSelectedAssignee] = useState(assignees[0]);
  const [selectedCategory, setSelectedCategory] = useState(taskCategories[0]);
  const [taskType, setTaskType] = useState('one-time');
  const [selectedFrequency, setSelectedFrequency] = useState(recurringFrequencies[0]);
  const [selectedReminder, setSelectedReminder] = useState(reminderOptions[2]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(() => {
    const next = new Date();
    next.setHours(18, 0, 0, 0);
    return next;
  });
  const [selectedWeekdays, setSelectedWeekdays] = useState([]);
  const [notes, setNotes] = useState('');
  const [pickerMode, setPickerMode] = useState(null);
  const notesRef = useRef(null);
  const scrollRef = useRef(null);
  const isEditing = Boolean(initialTask);

  const openTasks = tasks.filter((task) => !task.completed);
  const completedTasks = tasks.filter((task) => task.completed);
  const recurringTasks = tasks.filter((task) => task.type === 'recurring');
  const oneTimeTasks = tasks.filter((task) => task.type === 'one-time');
  const dateLabel = useMemo(() => formatDateValue(selectedDate), [selectedDate]);
  const timeLabel = useMemo(() => formatTimeValue(selectedTime), [selectedTime]);
  const requiredDaysCount = getRequiredDaysCount(selectedFrequency);
  const shouldShowWeekdays = taskType === 'recurring' && requiredDaysCount > 0;

  useEffect(() => {
    if (!initialTask) {
      resetForm();
      return;
    }

    setTitle(initialTask.title || '');
    setSelectedAssignee(initialTask.assignee || assignees[0]);
    setSelectedCategory(initialTask.category || taskCategories[0]);
    setTaskType(initialTask.type || 'one-time');
    setSelectedFrequency(initialTask.frequency || recurringFrequencies[0]);
    setSelectedReminder(initialTask.reminder || reminderOptions[2]);
    setSelectedWeekdays(Array.isArray(initialTask.weekdays) ? initialTask.weekdays : []);
    setNotes(initialTask.notes || '');

    setSelectedDate(parseStoredDate(initialTask.date));
    setSelectedTime(parseStoredTime(initialTask.time));
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    });
  }, [initialTask, assignees, taskCategories]);

  function dismissKeyboard() {
    Keyboard.dismiss();
  }

  function closePicker() {
    setPickerMode(null);
  }

  function openPicker(mode) {
    dismissKeyboard();
    setPickerMode(mode);
  }

  function resetForm() {
    setTitle('');
    setSelectedAssignee(assignees[0]);
    setSelectedCategory(taskCategories[0]);
    setTaskType('one-time');
    setSelectedFrequency(recurringFrequencies[0]);
    setSelectedReminder(reminderOptions[2]);
    setSelectedDate(new Date());
    const next = new Date();
    next.setHours(18, 0, 0, 0);
    setSelectedTime(next);
    setSelectedWeekdays([]);
    setNotes('');
    closePicker();
  }

  function handlePickerChange(event, value) {
    if (Platform.OS === 'android') {
      setPickerMode(null);
    }

    if (event?.type === 'dismissed' || !value) {
      return;
    }

    if (pickerMode === 'date') {
      setSelectedDate((currentDate) => mergeTimeIntoDate(value, currentDate));
      return;
    }

    if (pickerMode === 'time') {
      setSelectedTime(value);
    }
  }

  function toggleWeekday(day) {
    setSelectedWeekdays((currentDays) => {
      if (currentDays.includes(day)) {
        return currentDays.filter((currentDay) => currentDay !== day);
      }

      if (requiredDaysCount > 0 && currentDays.length >= requiredDaysCount) {
        return currentDays;
      }

      return [...currentDays, day];
    });
  }

  function handleAdd() {
    dismissKeyboard();

    if (!title.trim()) {
      Alert.alert('חסר שם למשימה', 'כדי לשמור משימה צריך קודם לכתוב מה צריך לעשות.');
      return;
    }

    if (shouldShowWeekdays && selectedWeekdays.length !== requiredDaysCount) {
      Alert.alert('חסרים ימים', `כדי לשמור משימה בתדירות ${selectedFrequency} צריך לבחור ${requiredDaysCount} ימים.`);
      return;
    }

    onAdd({
      id: initialTask?.id || String(Date.now()),
      title: title.trim(),
      assignee: selectedAssignee,
      category: selectedCategory,
      notes: notes.trim(),
      type: taskType,
      frequency: taskType === 'recurring' ? selectedFrequency : null,
      weekdays: taskType === 'recurring' ? selectedWeekdays : [],
      reminder: selectedReminder,
      date: taskType === 'one-time' ? dateLabel : null,
      time: timeLabel,
      completed: initialTask?.completed || false,
      createdAt: initialTask?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    resetForm();
  }

  function handleRemove(taskId) {
    Alert.alert('למחוק את המשימה?', 'אפשר תמיד להוסיף אותה שוב אחר כך.', [
      { text: 'ביטול', style: 'cancel' },
      { text: 'מחיקה', style: 'destructive', onPress: () => onRemove(taskId) },
    ]);
  }

  function renderTask(task) {
    const notificationStatus = getNotificationStatusText(task);

    return (
      <View key={task.id} style={styles.taskRow}>
        <View style={styles.taskActions}>
          <Pressable onPress={() => onEdit(task)} style={({ pressed }) => [styles.editButton, pressed && styles.smallPressed]}>
            <Text style={styles.editButtonText}>ערוך</Text>
          </Pressable>
          <Pressable onPress={() => handleRemove(task.id)} style={({ pressed }) => [styles.removeButton, pressed && styles.smallPressed]}>
            <Text style={styles.removeButtonText}>מחק</Text>
          </Pressable>
          <Pressable onPress={() => onToggle(task.id)} style={({ pressed }) => [styles.toggleButton, task.completed && styles.toggleButtonDone, pressed && styles.smallPressed]}>
            <Text style={[styles.toggleButtonText, task.completed && styles.toggleButtonTextDone]}>{task.completed ? 'החזר' : 'סמן כבוצע'}</Text>
          </Pressable>
        </View>

        <View style={styles.taskContent}>
          <Text style={[styles.taskTitle, task.completed && styles.taskTitleDone]}>{task.title}</Text>
          <Text style={styles.taskMeta}>{`${task.category} · ${task.assignee} · ${task.type === 'recurring' ? 'קבועה' : 'חד פעמית'}`}</Text>
          <Text style={styles.taskSchedule}>{buildScheduleText(task)}</Text>
          {notificationStatus ? <Text style={styles.notificationStatus}>{notificationStatus}</Text> : null}
          {task.notes ? <Text style={styles.taskNotes}>{task.notes}</Text> : null}
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.backgroundOrbTop} />
      <View style={styles.backgroundOrbBottom} />

      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Pressable onPress={onBack} style={({ pressed }) => [styles.backButton, pressed && styles.backPressed]}>
          <Text style={styles.backButtonText}>→ חזרה</Text>
        </Pressable>

        <View style={styles.heroCard}>
          <Text style={styles.eyebrow}>שגרת הבית</Text>
          <Text style={styles.title}>{isEditing ? 'עריכת משימה' : 'משימות בית'}</Text>
          <Text style={styles.subtitle}>כאן מחלקים אחריות בין בני הבית שהגדרת, עוקבים אחרי משימות חד פעמיות וקבועות, ומכינים בסיס טבעי לתזכורות.</Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>חד פעמיות</Text>
            <Text style={styles.summaryValue}>{oneTimeTasks.length}</Text>
          </View>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>קבועות</Text>
            <Text style={[styles.summaryValue, styles.recurringValue]}>{recurringTasks.length}</Text>
          </View>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>פתוחות</Text>
            <Text style={[styles.summaryValue, styles.openValue]}>{openTasks.length}</Text>
          </View>
        </View>

        <Pressable onPress={dismissKeyboard} style={styles.formCard}>
          {isEditing ? (
            <View style={styles.editingNotice}>
              <Text style={styles.editingNoticeTitle}>מצב עריכה</Text>
              <Text style={styles.editingNoticeText}>הטופס נטען עם פרטי המשימה שבחרת. אפשר לעדכן ולשמור שינויים.</Text>
            </View>
          ) : null}

          <Text style={styles.requiredHint}>שדות עם * הם שדות חובה</Text>

          <RequiredLabel>סוג משימה</RequiredLabel>
          <View style={styles.chipsWrap}>
            {taskTypes.map((item) => {
              const isSelected = taskType === item.key;
              return (
                <Pressable key={item.key} onPress={() => setTaskType(item.key)} style={({ pressed }) => [styles.chip, isSelected && styles.chipSelected, pressed && styles.smallPressed]}>
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{item.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <RequiredLabel>מה צריך לעשות?</RequiredLabel>
          <TextInput
            placeholder="למשל: להפעיל מכונה"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={title}
            onChangeText={setTitle}
            returnKeyType="next"
          />

          <Text style={styles.fieldLabel}>מי אחראי?</Text>
          <View style={styles.chipsWrap}>
            {assignees.map((assignee) => {
              const isSelected = selectedAssignee === assignee;
              return (
                <Pressable key={assignee} onPress={() => setSelectedAssignee(assignee)} style={({ pressed }) => [styles.chip, isSelected && styles.chipSelected, pressed && styles.smallPressed]}>
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{assignee}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>תחום</Text>
          <View style={styles.chipsWrap}>
            {taskCategories.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <Pressable key={category} onPress={() => setSelectedCategory(category)} style={({ pressed }) => [styles.chip, isSelected && styles.chipSelected, pressed && styles.smallPressed]}>
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{category}</Text>
                </Pressable>
              );
            })}
          </View>

          {taskType === 'recurring' ? (
            <>
              <RequiredLabel>תדירות</RequiredLabel>
              <View style={styles.chipsWrap}>
                {recurringFrequencies.map((frequency) => {
                  const isSelected = selectedFrequency === frequency;
                  return (
                    <Pressable key={frequency} onPress={() => { setSelectedFrequency(frequency); setSelectedWeekdays([]); }} style={({ pressed }) => [styles.chip, isSelected && styles.chipSelected, pressed && styles.smallPressed]}>
                      <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{frequency}</Text>
                    </Pressable>
                  );
                })}
              </View>

              {selectedFrequency === 'יומי' && <Text style={styles.inlineHint}>במשימה יומית אין צורך לבחור ימים, כי היא רצה כל יום.</Text>}

              {shouldShowWeekdays && (
                <>
                  <RequiredLabel>ימי ביצוע</RequiredLabel>
                  <Text style={styles.inlineHint}>{`בחר ${requiredDaysCount} ימים`}</Text>
                  <View style={styles.chipsWrap}>
                    {weekdays.map((day) => {
                      const isSelected = selectedWeekdays.includes(day);
                      const isDisabled = !isSelected && selectedWeekdays.length >= requiredDaysCount;
                      return (
                        <Pressable key={day} onPress={() => !isDisabled && toggleWeekday(day)} style={({ pressed }) => [styles.dayChip, isSelected && styles.chipSelected, isDisabled && styles.dayChipDisabled, pressed && !isDisabled && styles.smallPressed]}>
                          <Text style={[styles.chipText, isSelected && styles.chipTextSelected, isDisabled && styles.dayChipTextDisabled]}>{day}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              )}
            </>
          ) : (
            <>
              <RequiredLabel>תאריך לביצוע</RequiredLabel>
              <Pressable onPress={() => openPicker('date')} style={({ pressed }) => [styles.pickerField, pressed && styles.smallPressed]}>
                <Text style={styles.pickerFieldValue}>{dateLabel}</Text>
              </Pressable>
            </>
          )}

          <RequiredLabel>שעה</RequiredLabel>
          <Pressable onPress={() => openPicker('time')} style={({ pressed }) => [styles.pickerField, pressed && styles.smallPressed]}>
            <Text style={styles.pickerFieldValue}>{timeLabel}</Text>
          </Pressable>

          {pickerMode && Platform.OS === 'ios' && (
            <View style={styles.pickerCard}>
              <View style={styles.pickerHeader}>
                <Pressable onPress={closePicker} style={({ pressed }) => [styles.pickerDoneButton, pressed && styles.smallPressed]}>
                  <Text style={styles.pickerDoneText}>אישור</Text>
                </Pressable>
                <Text style={styles.pickerTitle}>{pickerMode === 'date' ? 'בחירת תאריך' : 'בחירת שעה'}</Text>
              </View>
              <DateTimePicker value={pickerMode === 'date' ? selectedDate : selectedTime} mode={pickerMode} display="spinner" onChange={handlePickerChange} textColor={colors.textPrimary} themeVariant="light" />
            </View>
          )}

          {pickerMode && Platform.OS === 'android' && <DateTimePicker value={pickerMode === 'date' ? selectedDate : selectedTime} mode={pickerMode} display="default" onChange={handlePickerChange} />}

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

          <Text style={styles.fieldLabel}>הערה קצרה</Text>
          <TextInput ref={notesRef} placeholder="אופציונלי" placeholderTextColor={colors.textMuted} style={[styles.input, styles.notesInput]} textAlign="right" value={notes} onChangeText={setNotes} multiline inputAccessoryViewID={Platform.OS === 'ios' ? notesAccessoryId : undefined} />

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>התראות מקומיות</Text>
            <Text style={styles.infoText}>הלוגיקה כבר מוכנה גם למשימות יומיות וגם לימי ביצוע שבועיים. ב-Expo Go עדיין לא תראה התראה בפועל, אבל ב-development build היא תעבוד טוב יותר.</Text>
          </View>

          <Pressable onPress={handleAdd} style={({ pressed }) => [styles.addButton, pressed && styles.addPressed]}>
            <Text style={styles.addButtonText}>{isEditing ? 'שמירת שינויים' : 'הוספת משימה'}</Text>
          </Pressable>
        </Pressable>

        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>משימות פתוחות</Text>
          <View style={styles.listCard}>{openTasks.length === 0 ? <Text style={styles.emptyText}>אין כרגע משימות פתוחות.</Text> : openTasks.map(renderTask)}</View>
        </View>

        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>משימות שהושלמו</Text>
          <View style={styles.listCard}>{completedTasks.length === 0 ? <Text style={styles.emptyText}>עדיין לא סומנו משימות כבוצעו.</Text> : completedTasks.map(renderTask)}</View>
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
  backButtonText: { color: colors.goldDeep, fontSize: 14, fontWeight: '700', textAlign: 'right' },
  heroCard: { backgroundColor: colors.hero, borderRadius: radius.hero, padding: spacing.xl, borderWidth: 1, borderColor: colors.borderSoft, marginBottom: spacing.lg },
  eyebrow: { fontSize: 13, fontWeight: '700', color: colors.goldDeep, textAlign: 'right' },
  title: { marginTop: spacing.sm, fontSize: 32, fontWeight: '800', color: colors.textPrimary, textAlign: 'right' },
  subtitle: { marginTop: spacing.sm, fontSize: 15, lineHeight: 23, color: colors.textSecondary, textAlign: 'right' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', columnGap: spacing.md, marginBottom: spacing.lg },
  summaryTile: { flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.md, alignItems: 'flex-end', ...shadows.soft },
  summaryLabel: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', textAlign: 'right' },
  summaryValue: { marginTop: spacing.sm, color: colors.textPrimary, fontSize: 24, fontWeight: '800', textAlign: 'right' },
  recurringValue: { color: colors.goldDeep },
  openValue: { color: colors.sage },
  formCard: { backgroundColor: colors.card, borderRadius: radius.hero, padding: spacing.xl, borderWidth: 1, borderColor: colors.borderSoft, ...shadows.card },
  editingNotice: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.md, marginBottom: spacing.lg },
  editingNoticeTitle: { color: colors.goldDeep, fontSize: 15, fontWeight: '800', textAlign: 'right' },
  editingNoticeText: { marginTop: spacing.xs, color: colors.textSecondary, fontSize: 13, lineHeight: 20, textAlign: 'right' },
  requiredHint: { color: colors.textMuted, fontSize: 13, textAlign: 'right', marginBottom: spacing.lg },
  fieldLabel: { marginBottom: spacing.sm, fontSize: 16, fontWeight: '700', color: colors.textPrimary, textAlign: 'right' },
  requiredMark: { color: colors.terracotta },
  inlineHint: { color: colors.textMuted, fontSize: 12, textAlign: 'right', marginBottom: spacing.sm },
  input: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: 18, color: colors.textPrimary, marginBottom: spacing.lg },
  pickerField: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, paddingHorizontal: spacing.md, paddingVertical: spacing.md, marginBottom: spacing.lg, alignItems: 'flex-end' },
  pickerFieldValue: { color: colors.textPrimary, fontSize: 18, fontWeight: '600', textAlign: 'right' },
  pickerCard: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.md, marginBottom: spacing.lg },
  pickerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  pickerDoneButton: { backgroundColor: colors.goldDeep, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  pickerDoneText: { color: colors.card, fontSize: 12, fontWeight: '700' },
  pickerTitle: { color: colors.textPrimary, fontSize: 14, fontWeight: '700', textAlign: 'right' },
  notesInput: { minHeight: 88, textAlignVertical: 'top' },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: spacing.sm, marginBottom: spacing.lg },
  chip: { backgroundColor: colors.cardMuted, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1, borderColor: colors.borderSoft },
  dayChip: { minWidth: 44, alignItems: 'center', backgroundColor: colors.cardMuted, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1, borderColor: colors.borderSoft },
  dayChipDisabled: { opacity: 0.45 },
  dayChipTextDisabled: { color: colors.textMuted },
  chipSelected: { backgroundColor: colors.goldDeep, borderColor: colors.goldDeep },
  chipText: { color: colors.textSecondary, fontSize: 14, fontWeight: '600', textAlign: 'right' },
  chipTextSelected: { color: colors.card },
  infoCard: { backgroundColor: colors.cardMuted, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.md, marginBottom: spacing.xl },
  infoTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '700', textAlign: 'right' },
  infoText: { marginTop: spacing.xs, color: colors.textSecondary, fontSize: 14, lineHeight: 22, textAlign: 'right' },
  addButton: { backgroundColor: colors.goldDeep, borderRadius: radius.lg, paddingVertical: spacing.md, alignItems: 'center', justifyContent: 'center' },
  addPressed: { opacity: 0.88 },
  addButtonText: { color: colors.card, fontSize: 17, fontWeight: '800' },
  listSection: { marginTop: spacing.xl },
  sectionTitle: { fontSize: 24, fontWeight: '700', color: colors.textPrimary, textAlign: 'right', marginBottom: spacing.lg },
  listCard: { backgroundColor: colors.card, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.borderSoft, padding: spacing.lg },
  emptyText: { color: colors.textMuted, fontSize: 14, textAlign: 'right' },
  taskRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderSoft, columnGap: spacing.md },
  taskContent: { flex: 1, alignItems: 'flex-end' },
  taskTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '700', textAlign: 'right' },
  taskTitleDone: { color: colors.textMuted, textDecorationLine: 'line-through' },
  taskMeta: { marginTop: spacing.xs, color: colors.textSecondary, fontSize: 13, textAlign: 'right' },
  taskSchedule: { marginTop: spacing.xs, color: colors.goldDeep, fontSize: 12, fontWeight: '700', textAlign: 'right' },
  notificationStatus: { marginTop: spacing.xs, color: colors.sage, fontSize: 12, fontWeight: '700', textAlign: 'right' },
  taskNotes: { marginTop: spacing.xs, color: colors.textMuted, fontSize: 12, lineHeight: 18, textAlign: 'right' },
  taskActions: { flexDirection: 'row', alignItems: 'center', columnGap: spacing.sm },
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
  accessoryButton: { backgroundColor: colors.goldDeep, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  accessoryButtonText: { color: colors.card, fontSize: 14, fontWeight: '700' },
});
