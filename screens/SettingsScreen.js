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

import { centerCardOptions, normalizeCenterCards } from '../homeDashboard';
import { normalizeQuickActions, quickActionOptions } from '../homeQuickActions';
import { colors, radius, shadows, spacing } from '../theme';

const budgetAccessoryId = 'settingsBudgetAccessory';
const memberAccessoryId = 'settingsMemberAccessory';
const categoryAccessoryId = 'settingsCategoryAccessory';
const memberRoles = ['אני', 'בן/בת זוג', 'ילד/ה'];
const defaultMemberRole = 'בן/בת זוג';
const categoryGroups = [
  { key: 'expenseCategories', label: 'הוצאות' },
  { key: 'incomeSources', label: 'הכנסות' },
  { key: 'shoppingCategories', label: 'קניות' },
  { key: 'taskCategories', label: 'משימות' },
  { key: 'paymentCategories', label: 'תשלומים' },
];

function formatCurrency(amount) {
  return new Intl.NumberFormat('he-IL', {
    style: 'currency',
    currency: 'ILS',
    maximumFractionDigits: 0,
  }).format(amount);
}

function cloneCategorySettings(initialCategorySettings) {
  const next = {};
  categoryGroups.forEach((group) => {
    next[group.key] = Array.isArray(initialCategorySettings?.[group.key]) ? initialCategorySettings[group.key] : [];
  });
  return next;
}

export default function SettingsScreen({
  initialBudget,
  initialHomeName,
  initialMembers,
  initialCategorySettings,
  initialHomeQuickActions,
  initialHomeCenterCards,
  onBack,
  onSave,
}) {
  const [homeName, setHomeName] = useState(initialHomeName || 'בית שלי');
  const [budget, setBudget] = useState(initialBudget ? String(initialBudget) : '');
  const [memberName, setMemberName] = useState('');
  const [selectedRole, setSelectedRole] = useState(defaultMemberRole);
  const [members, setMembers] = useState(
    Array.isArray(initialMembers) && initialMembers.length > 0 ? initialMembers : [{ id: 'me', name: 'אני', role: 'אני' }]
  );
  const [selectedCategoryGroup, setSelectedCategoryGroup] = useState(categoryGroups[0].key);
  const [categoryName, setCategoryName] = useState('');
  const [categorySettings, setCategorySettings] = useState(() => cloneCategorySettings(initialCategorySettings));
  const [homeQuickActions, setHomeQuickActions] = useState(() => normalizeQuickActions(initialHomeQuickActions));
  const [homeCenterCards, setHomeCenterCards] = useState(() => normalizeCenterCards(initialHomeCenterCards));
  const [saveMessage, setSaveMessage] = useState('');
  const memberInputRef = useRef(null);
  const categoryInputRef = useRef(null);

  const normalizedBudget = useMemo(() => Number((budget || '0').replace(',', '.')) || 0, [budget]);
  const hasPrimaryMember = members.some((member) => member.role === 'אני');

  function dismissKeyboard() {
    Keyboard.dismiss();
  }

  function handleAddMember() {
    dismissKeyboard();
    const trimmedName = memberName.trim();

    if (!trimmedName) {
      Alert.alert('חסר שם', 'כדי להוסיף בן/בת בית צריך קודם לכתוב שם.');
      return;
    }

    if (members.some((member) => member.name === trimmedName)) {
      Alert.alert('כבר קיים', 'בן הבית הזה כבר נמצא ברשימה.');
      return;
    }

    if (selectedRole === 'אני' && hasPrimaryMember) {
      Alert.alert('כבר הוגדר משתמש ראשי', 'אפשר להגדיר רק משתמש אחד מסוג אני.');
      return;
    }

    setMembers((currentMembers) => [
      ...currentMembers,
      {
        id: String(Date.now()),
        name: trimmedName,
        role: selectedRole,
      },
    ]);
    setMemberName('');
    setSelectedRole(defaultMemberRole);
    setTimeout(() => memberInputRef.current?.focus(), 150);
  }

  function handleRemoveMember(memberToRemove) {
    if (members.length === 1) {
      Alert.alert('אי אפשר למחוק', 'צריך להשאיר לפחות בן בית אחד ברשימה.');
      return;
    }

    if (memberToRemove.role === 'אני') {
      Alert.alert('אי אפשר למחוק', 'לפני שמוחקים את המשתמש הראשי צריך להעביר את סוג אני למישהו אחר.');
      return;
    }

    setMembers((currentMembers) => currentMembers.filter((member) => member.id !== memberToRemove.id));
  }

  function handleRoleChange(memberId, nextRole) {
    if (nextRole === 'אני' && members.some((member) => member.role === 'אני' && member.id !== memberId)) {
      Alert.alert('כבר הוגדר משתמש ראשי', 'אפשר להגדיר רק משתמש אחד מסוג אני.');
      return;
    }

    setMembers((currentMembers) => currentMembers.map((member) => (member.id === memberId ? { ...member, role: nextRole } : member)));
  }

  function handleAddCategory() {
    dismissKeyboard();
    const trimmedName = categoryName.trim();

    if (!trimmedName) {
      Alert.alert('חסרה קטגוריה', 'כדי להוסיף קטגוריה צריך קודם לכתוב שם.');
      return;
    }

    if (categorySettings[selectedCategoryGroup].includes(trimmedName)) {
      Alert.alert('כבר קיים', 'הקטגוריה הזו כבר קיימת ברשימה.');
      return;
    }

    setCategorySettings((currentSettings) => ({
      ...currentSettings,
      [selectedCategoryGroup]: [...currentSettings[selectedCategoryGroup], trimmedName],
    }));
    setCategoryName('');
    setTimeout(() => categoryInputRef.current?.focus(), 150);
  }

  function handleRemoveCategory(groupKey, categoryToRemove) {
    if ((categorySettings[groupKey] || []).length <= 1) {
      Alert.alert('אי אפשר למחוק', 'צריך להשאיר לפחות קטגוריה אחת בכל קבוצה.');
      return;
    }

    setCategorySettings((currentSettings) => ({
      ...currentSettings,
      [groupKey]: currentSettings[groupKey].filter((category) => category !== categoryToRemove),
    }));
  }

  function handleMoveQuickAction(actionKey, direction) {
    setHomeQuickActions((currentActions) => {
      const actionIndex = currentActions.findIndex((action) => action.key === actionKey);

      if (actionIndex === -1) {
        return currentActions;
      }

      const nextIndex = direction === 'up' ? actionIndex - 1 : actionIndex + 1;

      if (nextIndex < 0 || nextIndex >= currentActions.length) {
        return currentActions;
      }

      const nextActions = [...currentActions];
      const [movedAction] = nextActions.splice(actionIndex, 1);
      nextActions.splice(nextIndex, 0, movedAction);
      return nextActions;
    });
  }

  function handleToggleQuickAction(actionKey) {
    setHomeQuickActions((currentActions) => {
      const enabledCount = currentActions.filter((action) => action.enabled !== false).length;

      return currentActions.map((action) => {
        if (action.key !== actionKey) {
          return action;
        }

        if (action.enabled !== false && enabledCount === 1) {
          Alert.alert('צריך להשאיר פעולה אחת', 'כדאי שתישאר לפחות פעולה מהירה אחת במסך הבית.');
          return action;
        }

        return { ...action, enabled: action.enabled === false };
      });
    });
  }

  function handleMoveCenterCard(cardKey, direction) {
    setHomeCenterCards((currentCards) => {
      const cardIndex = currentCards.findIndex((card) => card.key === cardKey);

      if (cardIndex === -1) {
        return currentCards;
      }

      const nextIndex = direction === 'up' ? cardIndex - 1 : cardIndex + 1;

      if (nextIndex < 0 || nextIndex >= currentCards.length) {
        return currentCards;
      }

      const nextCards = [...currentCards];
      const [movedCard] = nextCards.splice(cardIndex, 1);
      nextCards.splice(nextIndex, 0, movedCard);
      return nextCards;
    });
  }

  function handleToggleCenterCard(cardKey) {
    setHomeCenterCards((currentCards) => {
      const enabledCount = currentCards.filter((card) => card.enabled !== false).length;

      return currentCards.map((card) => {
        if (card.key !== cardKey) {
          return card;
        }

        if (card.enabled !== false && enabledCount === 1) {
          Alert.alert('צריך להשאיר כרטיס אחד', 'כדאי שיופיע לפחות כרטיס אחד באזור מרכז הבית.');
          return card;
        }

        return { ...card, enabled: card.enabled === false };
      });
    });
  }

  function handleSave() {
    dismissKeyboard();

    const trimmedHomeName = homeName.trim();
    const numericBudget = Number(budget.replace(',', '.'));

    if (!trimmedHomeName) {
      Alert.alert('חסר שם לבית', 'כדי לשמור הגדרות צריך לבחור שם לבית.');
      return;
    }

    if (!numericBudget || numericBudget <= 0) {
      Alert.alert('חסר תקציב', 'כדי לשמור הגדרות צריך להזין תקציב חודשי חיובי.');
      return;
    }

    if (!members.some((member) => member.role === 'אני')) {
      Alert.alert('חסר משתמש ראשי', 'צריך שלפחות בן/בת בית אחד יוגדרו כסוג אני.');
      return;
    }

    onSave({
      homeName: trimmedHomeName,
      monthlyBudget: numericBudget,
      householdMembers: members,
      categorySettings,
      homeQuickActions,
      homeCenterCards,
    });

    setSaveMessage('ההגדרות נשמרו בהצלחה');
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
          <Text style={styles.eyebrow}>הגדרות הבית</Text>
          <Text style={styles.title}>פרטי הבית</Text>
          <Text style={styles.subtitle}>כאן מגדירים את הבסיס של הבית: מי אתם, מה התקציב החודשי ואילו קטגוריות מלוות את השימוש באפליקציה.</Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>בני בית</Text>
            <Text style={styles.summaryValue}>{members.length}</Text>
          </View>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>קטגוריות מותאמות</Text>
            <Text style={styles.summaryValue}>{categoryGroups.reduce((sum, group) => sum + categorySettings[group.key].length, 0)}</Text>
          </View>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>תקציב חודשי</Text>
            <Text style={[styles.summaryValue, styles.budgetValue]}>{formatCurrency(normalizedBudget)}</Text>
          </View>
        </View>

        <Pressable onPress={dismissKeyboard} style={styles.formCard}>
          <Text style={styles.fieldLabel}>שם הבית</Text>
          <TextInput
            placeholder="למשל: הבית של משפחת כהן"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={homeName}
            onChangeText={setHomeName}
            returnKeyType="next"
          />

          <Text style={styles.fieldLabel}>תקציב חודשי</Text>
          <TextInput
            keyboardType="numeric"
            placeholder="₪ 0"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={budget}
            onChangeText={setBudget}
            inputAccessoryViewID={Platform.OS === 'ios' ? budgetAccessoryId : undefined}
            returnKeyType="done"
            onSubmitEditing={dismissKeyboard}
          />

          <View style={styles.tipCard}>
            <Text style={styles.tipTitle}>בסיס אחד לכל האפליקציה</Text>
            <Text style={styles.tipText}>מה שתגדיר כאן יופיע בהמשך גם במשימות, גם בקניות, גם בתשלומים וגם בפעולות הפיננסיות.</Text>
          </View>

          <Text style={styles.sectionTitle}>מסך הבית</Text>
          <Text style={styles.fieldLabel}>הפעולות המהירות שלך</Text>
          <Text style={styles.inlineHint}>אפשר להסתיר פעולה, לשנות סדר, ולבנות לעצמך שורת קיצורים שמתאימה לשימוש בבית שלך.</Text>

          <View style={styles.homeActionsWrap}>
            {homeQuickActions.map((action, index) => {
              const actionMeta = quickActionOptions.find((option) => option.key === action.key);

              if (!actionMeta) {
                return null;
              }

              return (
                <View key={action.key} style={styles.homeActionCard}>
                  <View style={styles.homeActionHeader}>
                    <View style={styles.homeActionControls}>
                      <Pressable
                        onPress={() => handleMoveQuickAction(action.key, 'down')}
                        style={({ pressed }) => [styles.sortButton, index === homeQuickActions.length - 1 && styles.sortButtonDisabled, pressed && styles.backPressed]}
                        disabled={index === homeQuickActions.length - 1}
                      >
                        <Text style={styles.sortButtonText}>↓</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => handleMoveQuickAction(action.key, 'up')}
                        style={({ pressed }) => [styles.sortButton, index === 0 && styles.sortButtonDisabled, pressed && styles.backPressed]}
                        disabled={index === 0}
                      >
                        <Text style={styles.sortButtonText}>↑</Text>
                      </Pressable>
                    </View>

                    <View style={styles.homeActionMeta}>
                      <View style={[styles.homeActionIcon, { backgroundColor: `${actionMeta.tint}20` }]}>
                        <Text style={[styles.homeActionIconText, { color: actionMeta.tint }]}>{actionMeta.icon}</Text>
                      </View>
                      <View style={styles.homeActionTextWrap}>
                        <Text style={styles.memberChipText}>{actionMeta.label}</Text>
                        <Text style={styles.memberRoleText}>{action.enabled !== false ? 'מוצג במסך הבית' : 'מוסתר כרגע'}</Text>
                      </View>
                    </View>
                  </View>

                  <Pressable
                    onPress={() => handleToggleQuickAction(action.key)}
                    style={({ pressed }) => [
                      styles.quickToggleButton,
                      action.enabled !== false && styles.quickToggleButtonActive,
                      pressed && styles.backPressed,
                    ]}
                  >
                    <Text style={[styles.quickToggleButtonText, action.enabled !== false && styles.quickToggleButtonTextActive]}>
                      {action.enabled !== false ? 'להסתיר מהבית' : 'להחזיר למסך הבית'}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>כרטיסי מרכז הבית</Text>
          <Text style={styles.inlineHint}>אפשר לקבוע אילו כרטיסים יופיעו במרכז הבית ובאיזה סדר.</Text>

          <View style={styles.homeActionsWrap}>
            {homeCenterCards.map((card, index) => {
              const cardMeta = centerCardOptions.find((option) => option.key === card.key);

              if (!cardMeta) {
                return null;
              }

              return (
                <View key={card.key} style={styles.homeActionCard}>
                  <View style={styles.homeActionHeader}>
                    <View style={styles.homeActionControls}>
                      <Pressable
                        onPress={() => handleMoveCenterCard(card.key, 'down')}
                        style={({ pressed }) => [styles.sortButton, index === homeCenterCards.length - 1 && styles.sortButtonDisabled, pressed && styles.backPressed]}
                        disabled={index === homeCenterCards.length - 1}
                      >
                        <Text style={styles.sortButtonText}>↓</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => handleMoveCenterCard(card.key, 'up')}
                        style={({ pressed }) => [styles.sortButton, index === 0 && styles.sortButtonDisabled, pressed && styles.backPressed]}
                        disabled={index === 0}
                      >
                        <Text style={styles.sortButtonText}>↑</Text>
                      </Pressable>
                    </View>

                    <View style={styles.homeActionMeta}>
                      <View style={[styles.homeActionIcon, styles.centerCardIcon]}>
                        <Text style={styles.centerCardIconText}>□</Text>
                      </View>
                      <View style={styles.homeActionTextWrap}>
                        <Text style={styles.memberChipText}>{cardMeta.label}</Text>
                        <Text style={styles.memberRoleText}>{card.enabled !== false ? 'מופיע במרכז הבית' : 'מוסתר כרגע'}</Text>
                      </View>
                    </View>
                  </View>

                  <Pressable
                    onPress={() => handleToggleCenterCard(card.key)}
                    style={({ pressed }) => [
                      styles.quickToggleButton,
                      card.enabled !== false && styles.quickToggleButtonActive,
                      pressed && styles.backPressed,
                    ]}
                  >
                    <Text style={[styles.quickToggleButtonText, card.enabled !== false && styles.quickToggleButtonTextActive]}>
                      {card.enabled !== false ? 'להסתיר מהמרכז' : 'להחזיר למרכז הבית'}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>

          <Text style={styles.sectionTitle}>בני הבית</Text>
          <Text style={styles.fieldLabel}>סוג בן בית</Text>
          <View style={styles.rolesWrap}>
            {memberRoles.map((role) => {
              const isSelected = selectedRole === role;
              const isDisabled = role === 'אני' && hasPrimaryMember;

              return (
                <Pressable
                  key={role}
                  onPress={() => !isDisabled && setSelectedRole(role)}
                  style={({ pressed }) => [
                    styles.roleChip,
                    isSelected && styles.roleChipSelected,
                    isDisabled && styles.roleChipDisabled,
                    pressed && !isDisabled && styles.backPressed,
                  ]}
                >
                  <Text style={[styles.roleChipText, isSelected && styles.roleChipTextSelected, isDisabled && styles.roleChipTextDisabled]}>{role}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.inlineHint}>אני הוא משתמש ראשי יחיד. לשאר בני הבית בוחרים בן/בת זוג או ילד/ה.</Text>

          <Text style={styles.fieldLabel}>שם בן/בת בית</Text>
          <TextInput
            ref={memberInputRef}
            placeholder="שם בן/בת בית"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, styles.memberNameInput]}
            textAlign="right"
            value={memberName}
            onChangeText={setMemberName}
            inputAccessoryViewID={Platform.OS === 'ios' ? memberAccessoryId : undefined}
            returnKeyType="done"
            onSubmitEditing={handleAddMember}
          />

          <Pressable onPress={handleAddMember} style={({ pressed }) => [styles.addPrimaryButton, pressed && styles.savePressed]}>
            <Text style={styles.addPrimaryButtonText}>הוספת בן/בת בית</Text>
          </Pressable>

          <View style={styles.membersWrap}>
            {members.map((member) => (
              <View key={member.id} style={styles.memberCard}>
                <View style={styles.memberHeader}>
                  <Pressable onPress={() => handleRemoveMember(member)} style={({ pressed }) => [styles.memberRemoveButton, pressed && styles.backPressed]}>
                    <Text style={styles.memberRemoveText}>×</Text>
                  </Pressable>
                  <View style={styles.memberTextWrap}>
                    <Text style={styles.memberChipText}>{member.name}</Text>
                    <Text style={styles.memberRoleText}>{member.role}</Text>
                  </View>
                </View>

                <View style={styles.memberRolesRow}>
                  {memberRoles.map((role) => {
                    const isSelected = member.role === role;
                    const isDisabled = role === 'אני' && members.some((currentMember) => currentMember.role === 'אני' && currentMember.id !== member.id);

                    return (
                      <Pressable
                        key={`${member.id}-${role}`}
                        onPress={() => !isDisabled && handleRoleChange(member.id, role)}
                        style={({ pressed }) => [
                          styles.memberRoleChip,
                          isSelected && styles.memberRoleChipSelected,
                          isDisabled && styles.roleChipDisabled,
                          pressed && !isDisabled && styles.backPressed,
                        ]}
                      >
                        <Text
                          style={[
                            styles.memberRoleChipText,
                            isSelected && styles.memberRoleChipTextSelected,
                            isDisabled && styles.roleChipTextDisabled,
                          ]}
                        >
                          {role}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>קטגוריות מותאמות</Text>
          <Text style={styles.fieldLabel}>לאיזו קבוצה להוסיף?</Text>
          <View style={styles.rolesWrap}>
            {categoryGroups.map((group) => {
              const isSelected = selectedCategoryGroup === group.key;
              return (
                <Pressable
                  key={group.key}
                  onPress={() => setSelectedCategoryGroup(group.key)}
                  style={({ pressed }) => [styles.roleChip, isSelected && styles.roleChipSelected, pressed && styles.backPressed]}
                >
                  <Text style={[styles.roleChipText, isSelected && styles.roleChipTextSelected]}>{group.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>שם קטגוריה חדשה</Text>
          <TextInput
            ref={categoryInputRef}
            placeholder="למשל: חוגים"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlign="right"
            value={categoryName}
            onChangeText={setCategoryName}
            inputAccessoryViewID={Platform.OS === 'ios' ? categoryAccessoryId : undefined}
            returnKeyType="done"
            onSubmitEditing={handleAddCategory}
          />

          <Pressable onPress={handleAddCategory} style={({ pressed }) => [styles.addSecondaryButton, pressed && styles.savePressed]}>
            <Text style={styles.addSecondaryButtonText}>הוספת קטגוריה</Text>
          </Pressable>

          {categoryGroups.map((group) => (
            <View key={group.key} style={styles.categorySection}>
              <Text style={styles.categorySectionTitle}>{group.label}</Text>
              <View style={styles.categoryChipsWrap}>
                {categorySettings[group.key].map((category) => (
                  <View key={`${group.key}-${category}`} style={styles.categoryChipRow}>
                    <Pressable
                      onPress={() => handleRemoveCategory(group.key, category)}
                      style={({ pressed }) => [styles.categoryRemoveButton, pressed && styles.backPressed]}
                    >
                      <Text style={styles.memberRemoveText}>×</Text>
                    </Pressable>
                    <Text style={styles.categoryChipText}>{category}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}

          {saveMessage ? <Text style={styles.saveMessage}>{saveMessage}</Text> : null}

          <Pressable onPress={handleSave} style={({ pressed }) => [styles.saveButton, pressed && styles.savePressed]}>
            <Text style={styles.saveButtonText}>שמירת הגדרות הבית</Text>
          </Pressable>
        </Pressable>
      </ScrollView>

      {Platform.OS === 'ios' && (
        <>
          <InputAccessoryView nativeID={budgetAccessoryId}>
            <View style={styles.accessoryBar}>
              <Pressable onPress={dismissKeyboard} style={styles.accessoryButton}>
                <Text style={styles.accessoryButtonText}>סיום</Text>
              </Pressable>
            </View>
          </InputAccessoryView>
          <InputAccessoryView nativeID={memberAccessoryId}>
            <View style={styles.accessoryBar}>
              <Pressable onPress={handleAddMember} style={styles.accessoryButton}>
                <Text style={styles.accessoryButtonText}>הוסף</Text>
              </Pressable>
            </View>
          </InputAccessoryView>
          <InputAccessoryView nativeID={categoryAccessoryId}>
            <View style={styles.accessoryBar}>
              <Pressable onPress={handleAddCategory} style={styles.accessoryButton}>
                <Text style={styles.accessoryButtonText}>הוסף</Text>
              </Pressable>
            </View>
          </InputAccessoryView>
        </>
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
  budgetValue: {
    color: colors.clay,
    fontSize: 18,
  },
  formCard: {
    backgroundColor: colors.card,
    borderRadius: radius.hero,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    ...shadows.card,
  },
  sectionTitle: {
    marginBottom: spacing.md,
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'right',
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
  memberNameInput: {
    marginBottom: spacing.md,
  },
  rolesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  roleChip: {
    backgroundColor: colors.cardMuted,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  roleChipSelected: {
    backgroundColor: colors.clay,
    borderColor: colors.clay,
  },
  roleChipDisabled: {
    opacity: 0.4,
  },
  roleChipText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
  },
  roleChipTextSelected: {
    color: colors.card,
  },
  roleChipTextDisabled: {
    color: colors.textMuted,
  },
  inlineHint: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: 'right',
    marginBottom: spacing.lg,
  },
  addPrimaryButton: {
    backgroundColor: colors.heroBadge,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  addPrimaryButtonText: {
    color: colors.clay,
    fontSize: 14,
    fontWeight: '700',
  },
  addSecondaryButton: {
    backgroundColor: '#EFE2D5',
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  addSecondaryButtonText: {
    color: colors.clay,
    fontSize: 14,
    fontWeight: '700',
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
  homeActionsWrap: {
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  homeActionCard: {
    backgroundColor: colors.cardMuted,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    padding: spacing.md,
  },
  homeActionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  homeActionControls: {
    flexDirection: 'row',
    columnGap: spacing.sm,
  },
  sortButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sortButtonDisabled: {
    opacity: 0.35,
  },
  sortButtonText: {
    color: colors.clay,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 18,
  },
  homeActionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  homeActionTextWrap: {
    alignItems: 'flex-end',
    marginRight: spacing.sm,
  },
  homeActionIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeActionIconText: {
    fontSize: 18,
    fontWeight: '800',
  },
  centerCardIcon: {
    backgroundColor: colors.heroBadge,
  },
  centerCardIconText: {
    color: colors.clay,
    fontSize: 15,
    fontWeight: '800',
  },
  quickToggleButton: {
    marginTop: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickToggleButtonActive: {
    backgroundColor: colors.heroBadge,
    borderColor: colors.heroBadge,
  },
  quickToggleButtonText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
  quickToggleButtonTextActive: {
    color: colors.clay,
  },
  membersWrap: {
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  memberCard: {
    backgroundColor: colors.cardMuted,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    padding: spacing.md,
  },
  memberHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  memberTextWrap: {
    alignItems: 'flex-end',
  },
  memberChipText: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'right',
  },
  memberRoleText: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'right',
  },
  memberRolesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  memberRoleChip: {
    backgroundColor: colors.card,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  memberRoleChipSelected: {
    backgroundColor: colors.clay,
    borderColor: colors.clay,
  },
  memberRoleChipText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
  },
  memberRoleChipTextSelected: {
    color: colors.card,
  },
  memberRemoveButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F6E5D4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberRemoveText: {
    color: colors.terracotta,
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 16,
  },
  categorySection: {
    marginBottom: spacing.lg,
  },
  categorySectionTitle: {
    marginBottom: spacing.sm,
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'right',
  },
  categoryChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  categoryChipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    columnGap: spacing.sm,
  },
  categoryChipText: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  categoryRemoveButton: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#F6E5D4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveMessage: {
    marginBottom: spacing.md,
    color: colors.sage,
    fontSize: 13,
    fontWeight: '700',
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
