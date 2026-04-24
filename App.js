import { useEffect, useState } from 'react';
import { I18nManager, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';

import ExpenseScreen from './screens/ExpenseScreen';
import HomeScreen from './screens/HomeScreen';
import IncomeScreen from './screens/IncomeScreen';
import SettingsScreen from './screens/SettingsScreen';
import ReportsScreen from './screens/ReportsScreen';
import RecurringItemsScreen from './screens/RecurringItemsScreen';
import MenuScreen from './screens/MenuScreen';
import ShoppingScreen from './screens/ShoppingScreen';
import TasksScreen from './screens/TasksScreen';
import PaymentsScreen from './screens/PaymentsScreen';
import ServiceProvidersScreen from './screens/ServiceProvidersScreen';
import HouseDocumentsScreen from './screens/HouseDocumentsScreen';
import FamilyCalendarScreen from './screens/FamilyCalendarScreen';
import EmergencyContactsScreen from './screens/EmergencyContactsScreen';
import PlaceholderScreen from './screens/PlaceholderScreen';
import { defaultCenterCards, normalizeCenterCards } from './homeDashboard';
import { defaultQuickActions, normalizeQuickActions } from './homeQuickActions';
import { cancelTaskNotificationsAsync, scheduleTaskReminderAsync } from './services/notifications';

const STORAGE_KEY = 'household-manager-data';
const defaultHomeName = 'בית שלי';
const defaultHouseholdMembers = [{ id: 'me', name: 'אני', role: 'אני' }];
const defaultCategorySettings = {
  expenseCategories: ['סופר', 'חשבונות', 'בית', 'ילדים', 'תחבורה', 'אחר'],
  incomeSources: ['משכורת', 'עסק', 'החזר', 'מתנה', 'אחר'],
  shoppingCategories: ['סופר', 'פארם', 'ירקות', 'לבית', 'אחר'],
  taskCategories: ['מטבח', 'כביסה', 'סידורים', 'ניקיון', 'כללי'],
  paymentCategories: ['חשמל', 'מים', 'ארנונה', 'אינטרנט', 'גן/חוגים', 'אחר'],
};

function migrateRecurringExpensesToPayments(recurringItems, existingPayments) {
  const recurringExpenses = recurringItems.filter((item) => item.type === 'expense');

  const migrated = recurringExpenses
    .filter(
      (item) =>
        !existingPayments.some(
          (payment) =>
            payment.migratedFromRecurringId === item.id ||
            (payment.type === 'recurring' && payment.title === item.description && payment.amount === item.amount)
        )
    )
    .map((item) => ({
      id: `migrated-${item.id}`,
      migratedFromRecurringId: item.id,
      title: item.description,
      amount: item.amount,
      type: 'recurring',
      category: item.label,
      reminder: 'בזמן',
      dueDate: 'קבוע חודשי',
      notes: '',
      paid: false,
      createdAt: item.createdAt || new Date().toISOString(),
    }));

  return [...existingPayments, ...migrated];
}

function normalizeHouseholdMembers(savedMembers) {
  if (!Array.isArray(savedMembers) || savedMembers.length === 0) {
    return defaultHouseholdMembers;
  }

  return savedMembers.map((member, index) => {
    if (typeof member === 'string') {
      return {
        id: `legacy-${index}`,
        name: member,
        role: member === 'אני' ? 'אני' : 'בן/בת זוג',
      };
    }

    return {
      id: typeof member.id === 'string' ? member.id : `member-${index}`,
      name: typeof member.name === 'string' && member.name.trim() ? member.name : `בן בית ${index + 1}`,
      role: typeof member.role === 'string' && member.role.trim() ? member.role : 'בן/בת זוג',
    };
  });
}

function normalizeCategorySettings(savedSettings) {
  const nextSettings = { ...defaultCategorySettings };

  if (!savedSettings || typeof savedSettings !== 'object') {
    return nextSettings;
  }

  Object.keys(defaultCategorySettings).forEach((key) => {
    if (Array.isArray(savedSettings[key]) && savedSettings[key].length > 0) {
      nextSettings[key] = savedSettings[key];
    }
  });

  return nextSettings;
}

export default function App() {
  const [navigationStack, setNavigationStack] = useState(['home']);
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [recurringItems, setRecurringItems] = useState([]);
  const [shoppingItems, setShoppingItems] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [payments, setPayments] = useState([]);
  const [serviceProviders, setServiceProviders] = useState([]);
  const [houseDocuments, setHouseDocuments] = useState([]);
  const [familyEvents, setFamilyEvents] = useState([]);
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [homeName, setHomeName] = useState(defaultHomeName);
  const [householdMembers, setHouseholdMembers] = useState(defaultHouseholdMembers);
  const [categorySettings, setCategorySettings] = useState(defaultCategorySettings);
  const [homeQuickActions, setHomeQuickActions] = useState(defaultQuickActions);
  const [homeCenterCards, setHomeCenterCards] = useState(defaultCenterCards);
  const [editingExpense, setEditingExpense] = useState(null);
  const [editingShoppingItem, setEditingShoppingItem] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [editingPayment, setEditingPayment] = useState(null);
  const [editingServiceProvider, setEditingServiceProvider] = useState(null);
  const [editingHouseDocument, setEditingHouseDocument] = useState(null);
  const [editingFamilyEvent, setEditingFamilyEvent] = useState(null);
  const [editingEmergencyContact, setEditingEmergencyContact] = useState(null);
  const [isHydrated, setIsHydrated] = useState(false);

  const activeScreen = navigationStack[navigationStack.length - 1] || 'home';

  useEffect(() => {
    if (!I18nManager.isRTL) {
      I18nManager.allowRTL(true);
      if (Platform.OS !== 'web') {
        I18nManager.forceRTL(true);
      }
    }
  }, []);

  useEffect(() => {
    async function loadStoredData() {
      try {
        const savedData = await AsyncStorage.getItem(STORAGE_KEY);

        if (savedData) {
          const parsed = JSON.parse(savedData);
          const parsedRecurringItems = Array.isArray(parsed.recurringItems) ? parsed.recurringItems : [];
          const parsedPayments = Array.isArray(parsed.payments) ? parsed.payments : [];
          const nextPayments = migrateRecurringExpensesToPayments(parsedRecurringItems, parsedPayments);

          setExpenses(Array.isArray(parsed.expenses) ? parsed.expenses : []);
          setIncomes(Array.isArray(parsed.incomes) ? parsed.incomes : []);
          setRecurringItems(parsedRecurringItems.filter((item) => item.type !== 'expense'));
          setShoppingItems(Array.isArray(parsed.shoppingItems) ? parsed.shoppingItems : []);
          setTasks(Array.isArray(parsed.tasks) ? parsed.tasks : []);
          setPayments(nextPayments);
          setServiceProviders(Array.isArray(parsed.serviceProviders) ? parsed.serviceProviders : []);
          setHouseDocuments(Array.isArray(parsed.houseDocuments) ? parsed.houseDocuments : []);
          setFamilyEvents(Array.isArray(parsed.familyEvents) ? parsed.familyEvents : []);
          setEmergencyContacts(Array.isArray(parsed.emergencyContacts) ? parsed.emergencyContacts : []);
          setMonthlyBudget(typeof parsed.monthlyBudget === 'number' ? parsed.monthlyBudget : 0);
          setHomeName(typeof parsed.homeName === 'string' && parsed.homeName.trim() ? parsed.homeName : defaultHomeName);
          setHouseholdMembers(normalizeHouseholdMembers(parsed.householdMembers));
          setCategorySettings(normalizeCategorySettings(parsed.categorySettings));
          setHomeQuickActions(normalizeQuickActions(parsed.homeQuickActions));
          setHomeCenterCards(normalizeCenterCards(parsed.homeCenterCards));
        }
      } catch (error) {
        console.warn('Failed to load local data', error);
      } finally {
        setIsHydrated(true);
      }
    }

    loadStoredData();
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        expenses,
        incomes,
        recurringItems,
        shoppingItems,
        tasks,
        payments,
        serviceProviders,
        houseDocuments,
        familyEvents,
        emergencyContacts,
        monthlyBudget,
        homeName,
        householdMembers,
        categorySettings,
        homeQuickActions,
        homeCenterCards,
      })
    ).catch((error) => {
      console.warn('Failed to save local data', error);
    });
  }, [expenses, incomes, recurringItems, shoppingItems, tasks, payments, serviceProviders, houseDocuments, familyEvents, emergencyContacts, monthlyBudget, homeName, householdMembers, categorySettings, homeQuickActions, homeCenterCards, isHydrated]);

  function navigate(screen) {
    setNavigationStack((currentStack) => {
      if (currentStack[currentStack.length - 1] === screen) {
        return currentStack;
      }

      return [...currentStack, screen];
    });
  }

  function goBack() {
    setNavigationStack((currentStack) => (currentStack.length > 1 ? currentStack.slice(0, -1) : currentStack));
  }

  function handleAddExpense(expense) {
    setExpenses((currentExpenses) => {
      const existingIndex = currentExpenses.findIndex((item) => item.id === expense.id);

      if (existingIndex === -1) {
        return [expense, ...currentExpenses];
      }

      return currentExpenses.map((item) => (item.id === expense.id ? expense : item));
    });
    setEditingExpense(null);
    goBack();
  }

  function handleAddIncome(income) {
    setIncomes((currentIncomes) => [income, ...currentIncomes]);
    goBack();
  }

  function handleSaveSettings(nextSettings) {
    setMonthlyBudget(nextSettings.monthlyBudget);
    setHomeName(nextSettings.homeName);
    setHouseholdMembers(nextSettings.householdMembers);
    setCategorySettings(nextSettings.categorySettings);
    setHomeQuickActions(nextSettings.homeQuickActions);
    setHomeCenterCards(nextSettings.homeCenterCards);
    goBack();
  }

  function handleAddRecurringItem(item) {
    setRecurringItems((currentItems) => [item, ...currentItems]);
  }

  function handleRemoveRecurringItem(itemId) {
    setRecurringItems((currentItems) => currentItems.filter((item) => item.id !== itemId));
  }

  function handleAddShoppingItem(item) {
    setShoppingItems((currentItems) => {
      const existingIndex = currentItems.findIndex((currentItem) => currentItem.id === item.id);

      if (existingIndex === -1) {
        return [item, ...currentItems];
      }

      return currentItems.map((currentItem) => (currentItem.id === item.id ? item : currentItem));
    });
    setEditingShoppingItem(null);
  }

  function handleToggleShoppingItem(itemId) {
    setShoppingItems((currentItems) =>
      currentItems.map((item) =>
        item.id === itemId
          ? { ...item, completed: !item.completed, completedAt: item.completed ? null : new Date().toISOString() }
          : item
      )
    );
  }

  function handleRemoveShoppingItem(itemId) {
    setShoppingItems((currentItems) => currentItems.filter((item) => item.id !== itemId));
  }

  async function handleAddTask(task) {
    const previousTask = tasks.find((currentTask) => currentTask.id === task.id);

    if (previousTask?.notificationIds?.length) {
      await cancelTaskNotificationsAsync(previousTask.notificationIds);
    }

    const notificationDetails = await scheduleTaskReminderAsync(task);

    setTasks((currentTasks) => {
      const nextTask = {
        ...task,
        notificationIds: notificationDetails.notificationIds,
        notificationState: notificationDetails.notificationState,
      };
      const existingIndex = currentTasks.findIndex((currentTask) => currentTask.id === task.id);

      if (existingIndex === -1) {
        return [nextTask, ...currentTasks];
      }

      return currentTasks.map((currentTask) => (currentTask.id === task.id ? nextTask : currentTask));
    });
    setEditingTask(null);
  }

  async function handleToggleTask(taskId) {
    const targetTask = tasks.find((task) => task.id === taskId);

    if (!targetTask) {
      return;
    }

    if (!targetTask.completed) {
      await cancelTaskNotificationsAsync(targetTask.notificationIds);

      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === taskId
            ? { ...task, completed: true, completedAt: new Date().toISOString(), notificationIds: [] }
            : task
        )
      );

      return;
    }

    const reopenedTask = {
      ...targetTask,
      completed: false,
      completedAt: null,
    };

    const notificationDetails = await scheduleTaskReminderAsync(reopenedTask);

    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              completed: false,
              completedAt: null,
              notificationIds: notificationDetails.notificationIds,
              notificationState: notificationDetails.notificationState,
            }
          : task
      )
    );
  }

  async function handleRemoveTask(taskId) {
    const targetTask = tasks.find((task) => task.id === taskId);

    if (targetTask) {
      await cancelTaskNotificationsAsync(targetTask.notificationIds);
    }

    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId));
  }

  function handleAddPayment(payment) {
    setPayments((currentPayments) => {
      const existingIndex = currentPayments.findIndex((currentPayment) => currentPayment.id === payment.id);

      if (existingIndex === -1) {
        return [payment, ...currentPayments];
      }

      return currentPayments.map((currentPayment) => (currentPayment.id === payment.id ? payment : currentPayment));
    });
    setEditingPayment(null);
  }

  function handleTogglePayment(paymentId) {
    setPayments((currentPayments) =>
      currentPayments.map((payment) =>
        payment.id === paymentId
          ? { ...payment, paid: !payment.paid, paidAt: payment.paid ? null : new Date().toISOString() }
          : payment
      )
    );
  }

  function handleRemovePayment(paymentId) {
    setPayments((currentPayments) => currentPayments.filter((payment) => payment.id !== paymentId));
  }

  function handleAddServiceProvider(provider) {
    setServiceProviders((currentProviders) => {
      const existingIndex = currentProviders.findIndex((currentProvider) => currentProvider.id === provider.id);

      if (existingIndex === -1) {
        return [provider, ...currentProviders];
      }

      return currentProviders.map((currentProvider) => (currentProvider.id === provider.id ? provider : currentProvider));
    });
    setEditingServiceProvider(null);
  }

  function handleRemoveServiceProvider(providerId) {
    setServiceProviders((currentProviders) => currentProviders.filter((provider) => provider.id !== providerId));
  }

  function handleAddHouseDocument(document) {
    setHouseDocuments((currentDocuments) => {
      const existingIndex = currentDocuments.findIndex((currentDocument) => currentDocument.id === document.id);

      if (existingIndex === -1) {
        return [document, ...currentDocuments];
      }

      return currentDocuments.map((currentDocument) => (currentDocument.id === document.id ? document : currentDocument));
    });
    setEditingHouseDocument(null);
  }

  function handleRemoveHouseDocument(documentId) {
    setHouseDocuments((currentDocuments) => currentDocuments.filter((document) => document.id !== documentId));
  }

  function handleAddFamilyEvent(event) {
    setFamilyEvents((currentEvents) => {
      const existingIndex = currentEvents.findIndex((currentEvent) => currentEvent.id === event.id);

      if (existingIndex === -1) {
        return [event, ...currentEvents];
      }

      return currentEvents.map((currentEvent) => (currentEvent.id === event.id ? event : currentEvent));
    });
    setEditingFamilyEvent(null);
  }

  function handleRemoveFamilyEvent(eventId) {
    setFamilyEvents((currentEvents) => currentEvents.filter((event) => event.id !== eventId));
  }

  function handleAddEmergencyContact(contact) {
    setEmergencyContacts((currentContacts) => {
      const existingIndex = currentContacts.findIndex((currentContact) => currentContact.id === contact.id);

      if (existingIndex === -1) {
        return [contact, ...currentContacts];
      }

      return currentContacts.map((currentContact) => (currentContact.id === contact.id ? contact : currentContact));
    });
    setEditingEmergencyContact(null);
  }

  function handleRemoveEmergencyContact(contactId) {
    setEmergencyContacts((currentContacts) => currentContacts.filter((contact) => contact.id !== contactId));
  }

  function openServiceProviderEditor(provider) {
    setEditingServiceProvider(provider);
    navigate('providers');
  }

  function openHouseDocumentEditor(document) {
    setEditingHouseDocument(document);
    navigate('documents');
  }

  function openFamilyEventEditor(event) {
    setEditingFamilyEvent(event);
    navigate('calendar');
  }

  function openEmergencyContactEditor(contact) {
    setEditingEmergencyContact(contact);
    navigate('contacts');
  }

  function openExpenseEditor(expense) {
    setEditingExpense(expense);
    navigate('expense');
  }

  function openShoppingEditor(item) {
    setEditingShoppingItem(item);
    navigate('shopping');
  }

  function openTaskEditor(task) {
    setEditingTask({ ...task });
    navigate('tasks');
  }

  function openPaymentEditor(payment) {
    setEditingPayment(payment);
    navigate('payments');
  }

  function handleExpenseBack() {
    setEditingExpense(null);
    goBack();
  }

  function handleShoppingBack() {
    setEditingShoppingItem(null);
    goBack();
  }

  function handleTasksBack() {
    setEditingTask(null);
    goBack();
  }

  function handlePaymentsBack() {
    setEditingPayment(null);
    goBack();
  }

  function handleProvidersBack() {
    setEditingServiceProvider(null);
    goBack();
  }

  function handleDocumentsBack() {
    setEditingHouseDocument(null);
    goBack();
  }

  function handleCalendarBack() {
    setEditingFamilyEvent(null);
    goBack();
  }

  function handleContactsBack() {
    setEditingEmergencyContact(null);
    goBack();
  }

  return (
    <>
      <StatusBar style="dark" />
      {activeScreen === 'home' && (
        <HomeScreen
          expenses={expenses}
          incomes={incomes}
          payments={payments}
          serviceProviders={serviceProviders}
          houseDocuments={houseDocuments}
          familyEvents={familyEvents}
          emergencyContacts={emergencyContacts}
          tasks={tasks}
          shoppingItems={shoppingItems}
          monthlyBudget={monthlyBudget}
          homeName={homeName}
          householdMembers={householdMembers}
          quickActions={homeQuickActions}
          centerCards={homeCenterCards}
          onEditExpense={openExpenseEditor}
          onNavigate={navigate}
        />
      )}
      {activeScreen === 'menu' && <MenuScreen onBack={goBack} onNavigate={navigate} />}
      {activeScreen === 'expense' && (
        <ExpenseScreen onBack={handleExpenseBack} onSave={handleAddExpense} categories={categorySettings.expenseCategories} initialExpense={editingExpense} />
      )}
      {activeScreen === 'income' && (
        <IncomeScreen onBack={goBack} onSave={handleAddIncome} incomeSources={categorySettings.incomeSources} />
      )}
      {activeScreen === 'shopping' && (
        <ShoppingScreen
          items={shoppingItems}
          categories={categorySettings.shoppingCategories}
          onBack={handleShoppingBack}
          onAdd={handleAddShoppingItem}
          onToggle={handleToggleShoppingItem}
          onRemove={handleRemoveShoppingItem}
          onEdit={openShoppingEditor}
          initialItem={editingShoppingItem}
        />
      )}
      {activeScreen === 'tasks' && (
        <TasksScreen
          tasks={tasks}
          householdMembers={householdMembers}
          categories={categorySettings.taskCategories}
          onBack={handleTasksBack}
          onAdd={handleAddTask}
          onToggle={handleToggleTask}
          onRemove={handleRemoveTask}
          onEdit={openTaskEditor}
          initialTask={editingTask}
        />
      )}
      {activeScreen === 'payments' && (
        <PaymentsScreen
          payments={payments}
          categories={categorySettings.paymentCategories}
          onBack={handlePaymentsBack}
          onAdd={handleAddPayment}
          onToggle={handleTogglePayment}
          onRemove={handleRemovePayment}
          onEdit={openPaymentEditor}
          initialPayment={editingPayment}
        />
      )}
      {activeScreen === 'providers' && (
        <ServiceProvidersScreen
          providers={serviceProviders}
          onBack={handleProvidersBack}
          onAdd={handleAddServiceProvider}
          onRemove={handleRemoveServiceProvider}
          onEdit={openServiceProviderEditor}
          initialProvider={editingServiceProvider}
        />
      )}
      {activeScreen === 'documents' && (
        <HouseDocumentsScreen
          documents={houseDocuments}
          onBack={handleDocumentsBack}
          onAdd={handleAddHouseDocument}
          onRemove={handleRemoveHouseDocument}
          onEdit={openHouseDocumentEditor}
          initialDocument={editingHouseDocument}
        />
      )}
      {activeScreen === 'calendar' && (
        <FamilyCalendarScreen
          events={familyEvents}
          householdMembers={householdMembers}
          onBack={handleCalendarBack}
          onAdd={handleAddFamilyEvent}
          onRemove={handleRemoveFamilyEvent}
          onEdit={openFamilyEventEditor}
          initialEvent={editingFamilyEvent}
        />
      )}
      {activeScreen === 'contacts' && (
        <EmergencyContactsScreen
          contacts={emergencyContacts}
          onBack={handleContactsBack}
          onAdd={handleAddEmergencyContact}
          onRemove={handleRemoveEmergencyContact}
          onEdit={openEmergencyContactEditor}
          initialContact={editingEmergencyContact}
        />
      )}
      {activeScreen === 'recurring' && (
        <RecurringItemsScreen items={recurringItems} onBack={goBack} onAdd={handleAddRecurringItem} onRemove={handleRemoveRecurringItem} />
      )}
      {activeScreen === 'settings' && (
        <SettingsScreen
          initialBudget={monthlyBudget}
          initialHomeName={homeName}
          initialMembers={householdMembers}
          initialCategorySettings={categorySettings}
          initialHomeQuickActions={homeQuickActions}
          initialHomeCenterCards={homeCenterCards}
          onBack={goBack}
          onSave={handleSaveSettings}
        />
      )}
      {activeScreen === 'reports' && (
        <ReportsScreen expenses={expenses} incomes={incomes} payments={payments} monthlyBudget={monthlyBudget} onBack={goBack} />
      )}
      {activeScreen !== 'home' &&
        activeScreen !== 'menu' &&
        activeScreen !== 'expense' &&
        activeScreen !== 'income' &&
        activeScreen !== 'shopping' &&
        activeScreen !== 'tasks' &&
        activeScreen !== 'payments' &&
        activeScreen !== 'providers' &&
        activeScreen !== 'documents' &&
        activeScreen !== 'calendar' &&
        activeScreen !== 'contacts' &&
        activeScreen !== 'recurring' &&
        activeScreen !== 'settings' &&
        activeScreen !== 'reports' && <PlaceholderScreen screenKey={activeScreen} onBack={goBack} />}
    </>
  );
}
