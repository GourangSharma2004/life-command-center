import { useReminderStore, Reminder } from '../store/useReminderStore';

// ── SCHEDULER LAYER ──
class ReminderScheduler {
  private intervalId: NodeJS.Timeout | null = null;
  private isRunning = false;
  private readonly CHECK_INTERVAL = 60 * 1000; // 1 minute

  start() {
    if (this.isRunning) return;
    
    console.log('[ReminderScheduler] Starting...');
    this.isRunning = true;
    
    // Check immediately on start
    this.checkReminders();
    
    // Then check every minute
    this.intervalId = setInterval(() => {
      this.checkReminders();
    }, this.CHECK_INTERVAL);
  }

  stop() {
    if (!this.isRunning) return;
    
    console.log('[ReminderScheduler] Stopping...');
    this.isRunning = false;
    
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private checkReminders() {
    const now = new Date();
    const store = useReminderStore.getState();
    
    // Get all reminders that need checking
    const relevantReminders = store.reminders.filter(r => 
      r.status === 'upcoming' || r.status === 'due' || r.status === 'snoozed'
    );

    console.log(`[ReminderScheduler] Checking ${relevantReminders.length} reminders at ${now.toISOString()}`);

    relevantReminders.forEach(reminder => {
      this.processReminder(reminder, now);
    });
  }

  private processReminder(reminder: Reminder, now: Date) {
    const store = useReminderStore.getState();
    
    switch (reminder.status) {
      case 'upcoming':
        this.processUpcoming(reminder, now, store);
        break;
      case 'due':
        this.processDue(reminder, now, store);
        break;
      case 'snoozed':
        this.processSnoozed(reminder, now, store);
        break;
    }
  }

  // ── STATE MACHINE: UPCOMING → DUE ──
  private processUpcoming(reminder: Reminder, now: Date, store: ReturnType<typeof useReminderStore.getState>) {
    const scheduledTime = new Date(reminder.scheduledAt);
    
    if (scheduledTime <= now) {
      console.log(`[ReminderScheduler] UPCOMING → DUE: "${reminder.title}"`);
      store.updateReminder(reminder.id, { status: 'due' });
      // Add to global alert queue for persistent popup
      store.addToAlertQueue(reminder);
      this.triggerNotification(reminder);
    }
  }

  // ── STATE MACHINE: DUE → MISSED (after 1 hour) ──
  private processDue(reminder: Reminder, now: Date, store: ReturnType<typeof useReminderStore.getState>) {
    const scheduledTime = new Date(reminder.scheduledAt);
    const oneHourAfter = new Date(scheduledTime.getTime() + 60 * 60 * 1000);
    
    if (now > oneHourAfter) {
      console.log(`[ReminderScheduler] DUE → MISSED: "${reminder.title}"`);
      store.markMissed(reminder.id);
    }
  }

  // ── STATE MACHINE: SNOOZED → DUE ──
  private processSnoozed(reminder: Reminder, now: Date, store: ReturnType<typeof useReminderStore.getState>) {
    if (!reminder.snoozedUntil) return;
    
    const snoozeTime = new Date(reminder.snoozedUntil);
    
    if (snoozeTime <= now) {
      console.log(`[ReminderScheduler] SNOOZED → DUE: "${reminder.title}"`);
      store.updateReminder(reminder.id, { 
        status: 'due',
        snoozedUntil: undefined 
      });
      // Add to global alert queue for persistent popup
      store.addToAlertQueue(reminder);
      this.triggerNotification(reminder);
    }
  }

  // ── NOTIFICATION ENGINE ──
  private triggerNotification(reminder: Reminder) {
    // Use browser notification API if available
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Reminder Due', {
        body: reminder.title,
        icon: '/favicon.ico',
        tag: reminder.id, // Prevent duplicates
        requireInteraction: true,
      });
    }

    // Also emit custom event for UI components to listen to
    window.dispatchEvent(new CustomEvent('reminder:due', {
      detail: {
        id: reminder.id,
        title: reminder.title,
        note: reminder.note,
        scheduledAt: reminder.scheduledAt,
      }
    }));

    console.log(`[ReminderScheduler] NOTIFICATION: "${reminder.title}"`);
  }

  // Request notification permission on first interaction
  async requestNotificationPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.log('[ReminderScheduler] Browser notifications not supported');
      return false;
    }

    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') return false;

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  // Manual check (for testing or immediate updates)
  checkNow() {
    this.checkReminders();
  }

  // Get scheduler status
  getStatus() {
    return {
      isRunning: this.isRunning,
      interval: this.CHECK_INTERVAL,
    };
  }
}

// Singleton instance
export const reminderScheduler = new ReminderScheduler();

// Auto-start when module loads (in production)
if (typeof window !== 'undefined') {
  // Request notification permission on first user interaction
  const requestPermissionOnInteraction = () => {
    reminderScheduler.requestNotificationPermission();
    document.removeEventListener('click', requestPermissionOnInteraction);
    document.removeEventListener('keydown', requestPermissionOnInteraction);
  };
  
  document.addEventListener('click', requestPermissionOnInteraction, { once: true });
  document.addEventListener('keydown', requestPermissionOnInteraction, { once: true });
  
  // Start scheduler
  reminderScheduler.start();
}

// Export for manual control
export default reminderScheduler;
