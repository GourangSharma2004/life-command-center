import React, { useState } from 'react';
import { useReminderEngine } from '../hooks/useReminderEngine';

export const ReminderEngineDemo: React.FC = () => {
  const {
    upcomingReminders,
    dueReminders,
    missedReminders,
    snoozedReminders,
    schedulerStatus,
    createReminder,
    completeReminder,
    snoozeReminder,
    startScheduler,
    stopScheduler,
    checkNow,
    requestNotificationPermission,
  } = useReminderEngine();

  const [formData, setFormData] = useState({
    title: '',
    note: '',
    minutesFromNow: 5,
    repeatType: 'none' as 'none' | 'daily' | 'weekly' | 'custom',
  });

  const handleCreateTestReminder = () => {
    if (!formData.title.trim()) return;

    const scheduledAt = new Date(Date.now() + formData.minutesFromNow * 60 * 1000);
    
    createReminder(formData.title, scheduledAt, {
      note: formData.note || undefined,
      repeatType: formData.repeatType,
      repeatConfig: formData.repeatType === 'weekly' ? { days: [1, 3, 5] } : undefined,
    });

    setFormData({ title: '', note: '', minutesFromNow: 5, repeatType: 'none' });
  };

  const handleRequestPermission = async () => {
    const granted = await requestNotificationPermission();
    alert(granted ? 'Notifications enabled!' : 'Notifications denied or not supported');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="bg-gray-800 rounded-lg p-4">
        <h2 className="text-xl font-bold text-white mb-4">Reminder Engine Demo</h2>
        
        {/* Scheduler Status */}
        <div className="mb-4 p-3 bg-gray-700 rounded">
          <h3 className="text-sm font-semibold text-gray-300 mb-2">Scheduler Status</h3>
          <div className="text-xs text-gray-400 space-y-1">
            <p>Running: {schedulerStatus.isRunning ? '✅ Yes' : '❌ No'}</p>
            <p>Check Interval: {schedulerStatus.interval / 1000}s</p>
            <div className="flex gap-2 mt-2">
              <button
                onClick={startScheduler}
                className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
              >
                Start
              </button>
              <button
                onClick={stopScheduler}
                className="px-2 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
              >
                Stop
              </button>
              <button
                onClick={checkNow}
                className="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
              >
                Check Now
              </button>
              <button
                onClick={handleRequestPermission}
                className="px-2 py-1 bg-purple-600 text-white text-xs rounded hover:bg-purple-700"
              >
                Enable Notifications
              </button>
            </div>
          </div>
        </div>

        {/* Create Test Reminder */}
        <div className="mb-4 p-3 bg-gray-700 rounded">
          <h3 className="text-sm font-semibold text-gray-300 mb-2">Create Test Reminder</h3>
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Reminder title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-2 py-1 bg-gray-600 text-white text-sm rounded"
            />
            <input
              type="text"
              placeholder="Optional note"
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              className="w-full px-2 py-1 bg-gray-600 text-white text-sm rounded"
            />
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                max="1440"
                value={formData.minutesFromNow}
                onChange={(e) => setFormData({ ...formData, minutesFromNow: parseInt(e.target.value) || 5 })}
                className="w-20 px-2 py-1 bg-gray-600 text-white text-sm rounded"
              />
              <span className="text-gray-300 text-sm">minutes from now</span>
            </div>
            <select
              value={formData.repeatType}
              onChange={(e) => setFormData({ ...formData, repeatType: e.target.value as any })}
              className="w-full px-2 py-1 bg-gray-600 text-white text-sm rounded"
            >
              <option value="none">No repeat</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly (Mon, Wed, Fri)</option>
              <option value="custom">Custom</option>
            </select>
            <button
              onClick={handleCreateTestReminder}
              className="w-full px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
            >
              Create Reminder
            </button>
          </div>
        </div>

        {/* Reminders by Status */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 bg-gray-700 rounded">
            <h3 className="text-sm font-semibold text-gray-300 mb-2">
              Upcoming ({upcomingReminders.length})
            </h3>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {upcomingReminders.map((reminder) => (
                <div key={reminder.id} className="text-xs text-gray-400 p-1 bg-gray-600 rounded">
                  <p className="font-medium text-gray-300">{reminder.title}</p>
                  <p>{new Date(reminder.scheduledAt).toLocaleString()}</p>
                  <button
                    onClick={() => completeReminder(reminder.id)}
                    className="mt-1 px-2 py-0.5 bg-green-600 text-white rounded text-xs"
                  >
                    Complete
                  </button>
                </div>
              ))}
              {upcomingReminders.length === 0 && (
                <p className="text-xs text-gray-500">No upcoming reminders</p>
              )}
            </div>
          </div>

          <div className="p-3 bg-gray-700 rounded">
            <h3 className="text-sm font-semibold text-gray-300 mb-2">
              Due Now ({dueReminders.length})
            </h3>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {dueReminders.map((reminder) => (
                <div key={reminder.id} className="text-xs text-yellow-400 p-1 bg-yellow-900/30 rounded border border-yellow-600/30">
                  <p className="font-medium">{reminder.title}</p>
                  <p>{new Date(reminder.scheduledAt).toLocaleString()}</p>
                  <div className="flex gap-1 mt-1">
                    <button
                      onClick={() => completeReminder(reminder.id)}
                      className="px-2 py-0.5 bg-green-600 text-white rounded text-xs"
                    >
                      Complete
                    </button>
                    <button
                      onClick={() => snoozeReminder(reminder.id, 15)}
                      className="px-2 py-0.5 bg-orange-600 text-white rounded text-xs"
                    >
                      Snooze
                    </button>
                  </div>
                </div>
              ))}
              {dueReminders.length === 0 && (
                <p className="text-xs text-gray-500">No due reminders</p>
              )}
            </div>
          </div>

          <div className="p-3 bg-gray-700 rounded">
            <h3 className="text-sm font-semibold text-gray-300 mb-2">
              Snoozed ({snoozedReminders.length})
            </h3>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {snoozedReminders.map((reminder) => (
                <div key={reminder.id} className="text-xs text-orange-400 p-1 bg-orange-900/30 rounded">
                  <p className="font-medium">{reminder.title}</p>
                  <p>Snoozed until: {reminder.snoozedUntil?.toLocaleString()}</p>
                </div>
              ))}
              {snoozedReminders.length === 0 && (
                <p className="text-xs text-gray-500">No snoozed reminders</p>
              )}
            </div>
          </div>

          <div className="p-3 bg-gray-700 rounded">
            <h3 className="text-sm font-semibold text-gray-300 mb-2">
              Missed ({missedReminders.length})
            </h3>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {missedReminders.map((reminder) => (
                <div key={reminder.id} className="text-xs text-red-400 p-1 bg-red-900/30 rounded">
                  <p className="font-medium">{reminder.title}</p>
                  <p>Missed: {new Date(reminder.scheduledAt).toLocaleString()}</p>
                </div>
              ))}
              {missedReminders.length === 0 && (
                <p className="text-xs text-gray-500">No missed reminders</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReminderEngineDemo;
