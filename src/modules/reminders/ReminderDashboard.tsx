import React, { useState } from 'react';
import { useReminderEngine } from '../../hooks/useReminderEngine';
import { Reminder, RepeatType } from '../../store/useReminderStore';

// ── helpers ──────────────────────────────────────────────────────────────────
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatTime(d: Date | string): string {
  const date = new Date(d);
  return date.toLocaleString('en-US', {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
}

function timeAgo(d: Date | string): string {
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function timeUntil(d: Date | string): string {
  const diff = new Date(d).getTime() - Date.now();
  if (diff <= 0) return 'now';
  const m = Math.floor(diff / 60000);
  if (m < 60) return `in ${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `in ${h}h`;
  return `in ${Math.floor(h / 24)}d`;
}

function repeatLabel(r: Reminder): string {
  if (r.repeatType === 'none') return '';
  if (r.repeatType === 'daily') return '↻ Daily';
  if (r.repeatType === 'weekly') {
    const days = r.repeatConfig?.days?.map(d => DAY_LABELS[d]).join(', ') || 'Weekly';
    return `↻ ${days}`;
  }
  if (r.repeatType === 'custom') {
    const days = r.repeatConfig?.days?.map(d => DAY_LABELS[d]).join(', ') || 'Custom';
    return `↻ ${days}`;
  }
  return '';
}

// ── status colors ─────────────────────────────────────────────────────────────
const STATUS_STYLES: Record<string, { dot: string; badge: string; card: string }> = {
  upcoming:  { dot: 'rgb(34,211,238)',     badge: 'rgba(34,211,238,0.12)',   card: 'rgba(34,211,238,0.05)'  },
  due:       { dot: 'rgb(251,191,36)',     badge: 'rgba(251,191,36,0.15)',   card: 'rgba(251,191,36,0.06)'  },
  missed:    { dot: 'rgb(248,113,113)',    badge: 'rgba(248,113,113,0.12)',  card: 'rgba(248,113,113,0.05)' },
  completed: { dot: 'rgb(74,222,128)',     badge: 'rgba(74,222,128,0.1)',    card: 'rgba(74,222,128,0.04)'  },
  snoozed:   { dot: 'rgb(167,139,250)',    badge: 'rgba(167,139,250,0.12)',  card: 'rgba(167,139,250,0.05)' },
};

// ── sub-components ────────────────────────────────────────────────────────────
interface ReminderCardProps {
  reminder: Reminder;
  onComplete: (id: string) => void;
  onSnooze: (id: string, mins: number) => void;
  onDelete: (id: string) => void;
}

const ReminderCard: React.FC<ReminderCardProps> = ({ reminder, onComplete, onSnooze, onDelete }) => {
  const [showSnooze, setShowSnooze] = useState(false);
  const s = STATUS_STYLES[reminder.status] || STATUS_STYLES.upcoming;
  const isDue = reminder.status === 'due';
  const isUpcoming = reminder.status === 'upcoming';
  const isMissed = reminder.status === 'missed';
  const isCompleted = reminder.status === 'completed';
  const isSnoozed = reminder.status === 'snoozed';

  return (
    <div
      className="rounded-xl p-4 mb-3 relative group transition-all"
      style={{
        backgroundColor: s.card,
        border: `1px solid ${s.dot}22`,
        opacity: isCompleted ? 0.6 : 1,
      }}
    >
      {/* Pulsing indicator for due reminders */}
      {isDue && (
        <span
          className="absolute top-3 right-3 w-2.5 h-2.5 rounded-full"
          style={{ backgroundColor: s.dot, boxShadow: `0 0 6px ${s.dot}` }}
        />
      )}

      {/* Title row */}
      <div className="flex items-start gap-2.5 pr-4">
        <span
          className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
          style={{ backgroundColor: s.dot }}
        />
        <div className="min-w-0 flex-1">
          <p
            className="text-sm font-medium leading-snug"
            style={{
              color: isCompleted ? 'rgba(148,163,184,0.6)' : 'rgb(226,232,240)',
              textDecoration: isCompleted ? 'line-through' : 'none',
            }}
          >
            {reminder.title}
          </p>
          {reminder.note && (
            <p className="text-xs mt-0.5 line-clamp-2" style={{ color: 'rgba(148,163,184,0.6)' }}>
              {reminder.note}
            </p>
          )}
        </div>
      </div>

      {/* Meta row */}
      <div className="flex items-center gap-3 mt-2.5 ml-4.5 pl-[18px]">
        <span className="text-xs" style={{ color: 'rgba(100,116,139,0.7)' }}>
          {isUpcoming ? timeUntil(reminder.scheduledAt) : ''}
          {isDue ? `Due ${timeAgo(reminder.scheduledAt)}` : ''}
          {isMissed ? `Missed ${timeAgo(reminder.scheduledAt)}` : ''}
          {isCompleted ? `Done ${timeAgo(reminder.completedAt || reminder.updatedAt)}` : ''}
          {isSnoozed && reminder.snoozedUntil ? `Snoozed → ${formatTime(reminder.snoozedUntil)}` : ''}
        </span>
        <span className="text-xs" style={{ color: 'rgba(100,116,139,0.5)' }}>
          {formatTime(reminder.scheduledAt)}
        </span>
        {reminder.repeatType !== 'none' && (
          <span
            className="text-xs px-1.5 py-0.5 rounded"
            style={{ backgroundColor: s.badge, color: s.dot, fontSize: '10px' }}
          >
            {repeatLabel(reminder)}
          </span>
        )}
      </div>

      {/* Action row — visible on hover or if due */}
      {!isCompleted && (
        <div
          className="flex items-center gap-1.5 mt-3 pl-[18px] transition-all"
          style={{ opacity: isDue ? 1 : undefined }}
        >
          {(isUpcoming || isDue || isSnoozed || isMissed) && (
            <button
              onClick={() => onComplete(reminder.id)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all"
              style={{
                backgroundColor: 'rgba(74,222,128,0.12)',
                color: 'rgb(74,222,128)',
                border: '1px solid rgba(74,222,128,0.2)',
              }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(74,222,128,0.2)')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'rgba(74,222,128,0.12)')}
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M1.5 5L4 7.5L8.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Done
            </button>
          )}

          {(isDue || isUpcoming) && (
            <div className="relative">
              <button
                onClick={() => setShowSnooze(v => !v)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all"
                style={{
                  backgroundColor: 'rgba(167,139,250,0.1)',
                  color: 'rgb(167,139,250)',
                  border: '1px solid rgba(167,139,250,0.2)',
                }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(167,139,250,0.18)')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'rgba(167,139,250,0.1)')}
              >
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                  <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3"/>
                  <path d="M6 3.5V6L7.5 7.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                </svg>
                Snooze
              </button>
              {showSnooze && (
                <div
                  className="absolute bottom-full left-0 mb-1 rounded-lg py-1 z-20"
                  style={{
                    backgroundColor: 'rgb(22,28,38)',
                    border: '1px solid rgba(55,65,81,0.6)',
                    minWidth: '120px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
                  }}
                >
                  {[
                    { label: '15 minutes', mins: 15 },
                    { label: '1 hour',     mins: 60 },
                    { label: '3 hours',    mins: 180 },
                    { label: 'Tomorrow',   mins: 1440 },
                  ].map(opt => (
                    <button
                      key={opt.mins}
                      onClick={() => { onSnooze(reminder.id, opt.mins); setShowSnooze(false); }}
                      className="w-full text-left px-3 py-1.5 text-xs transition-colors"
                      style={{ color: 'rgb(203,213,225)' }}
                      onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)')}
                      onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            onClick={() => onDelete(reminder.id)}
            className="ml-auto px-2 py-1 rounded-md text-xs transition-all opacity-0 group-hover:opacity-100"
            style={{ color: 'rgba(248,113,113,0.6)' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'rgb(248,113,113)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(248,113,113,0.6)')}
            title="Delete reminder"
          >
            ×
          </button>
        </div>
      )}

      {/* Completed — just a delete button */}
      {isCompleted && (
        <button
          onClick={() => onDelete(reminder.id)}
          className="absolute top-3 right-3 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ color: 'rgba(248,113,113,0.5)' }}
        >
          ×
        </button>
      )}
    </div>
  );
};

// ── Column ────────────────────────────────────────────────────────────────────
interface ColumnProps {
  title: string;
  count: number;
  accent: string;
  empty: string;
  children: React.ReactNode;
}

const Column: React.FC<ColumnProps> = ({ title, count, accent, empty, children }) => (
  <div className="flex flex-col" style={{ minWidth: 0 }}>
    <div className="flex items-center gap-2 mb-4 px-1">
      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: accent }} />
      <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(255, 255, 255, 0.92)' }}>
        {title}
      </span>
      {count > 0 && (
        <span
          className="text-xs px-1.5 py-0.5 rounded-full ml-auto"
          style={{ backgroundColor: `${accent}20`, color: accent, fontSize: '10px', fontWeight: 600 }}
        >
          {count}
        </span>
      )}
    </div>
    <div className="flex-1 overflow-y-auto pr-1" style={{ maxHeight: 'calc(100vh - 220px)' }}>
      {count === 0 ? (
        <div
          className="rounded-xl py-8 flex flex-col items-center justify-center gap-2"
          style={{ border: '1px dashed rgba(255,255,255,0.12)' }}
        >
          <span style={{ color: 'rgba(255, 255, 255, 0.55)', fontSize: '13px' }}>{empty}</span>
        </div>
      ) : children}
    </div>
  </div>
);

// ── Add Reminder Form ─────────────────────────────────────────────────────────
interface AddFormProps {
  onClose: () => void;
  onCreate: (title: string, scheduledAt: Date, opts: { note?: string; repeatType?: RepeatType; repeatConfig?: { days?: number[]; interval?: number } }) => void;
}

const AddReminderForm: React.FC<AddFormProps> = ({ onClose, onCreate }) => {
  const now = new Date();
  const localISO = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

  const [title, setTitle]           = useState('');
  const [note, setNote]             = useState('');
  const [datetime, setDatetime]     = useState(localISO);
  const [repeatType, setRepeatType] = useState<RepeatType>('none');
  const [customDays, setCustomDays] = useState<number[]>([]);

  const toggleDay = (d: number) =>
    setCustomDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !datetime) return;
    const opts: any = { note: note.trim() || undefined, repeatType };
    if (repeatType === 'weekly' || repeatType === 'custom') {
      opts.repeatConfig = { days: customDays };
    }
    onCreate(title.trim(), new Date(datetime), opts);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-md rounded-2xl p-6"
        style={{
          backgroundColor: 'rgb(17,23,34)',
          border: '1px solid rgba(55,65,81,0.5)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
        }}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-semibold" style={{ color: 'rgb(226,232,240)', letterSpacing: '0.02em' }}>
            New Reminder
          </h3>
          <button onClick={onClose} style={{ color: 'rgba(100,116,139,0.6)', fontSize: '18px', lineHeight: 1 }}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <input
              autoFocus
              type="text"
              placeholder="What do you need to remember?"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg text-sm"
              style={{
                backgroundColor: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(55,65,81,0.5)',
                color: 'rgb(226,232,240)',
                outline: 'none',
              }}
              onFocus={e => (e.currentTarget.style.borderColor = 'rgba(34,211,238,0.4)')}
              onBlur={e => (e.currentTarget.style.borderColor = 'rgba(55,65,81,0.5)')}
            />
          </div>

          {/* Note */}
          <div>
            <textarea
              placeholder="Add a note (optional)"
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={2}
              className="w-full px-3 py-2.5 rounded-lg text-sm resize-none"
              style={{
                backgroundColor: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(55,65,81,0.5)',
                color: 'rgb(203,213,225)',
                outline: 'none',
              }}
              onFocus={e => (e.currentTarget.style.borderColor = 'rgba(34,211,238,0.4)')}
              onBlur={e => (e.currentTarget.style.borderColor = 'rgba(55,65,81,0.5)')}
            />
          </div>

          {/* DateTime */}
          <div>
            <label className="block text-xs mb-1.5" style={{ color: 'rgba(100,116,139,0.7)' }}>When</label>
            <input
              type="datetime-local"
              value={datetime}
              onChange={e => setDatetime(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg text-sm"
              style={{
                backgroundColor: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(55,65,81,0.5)',
                color: 'rgb(203,213,225)',
                outline: 'none',
                colorScheme: 'dark',
              }}
              onFocus={e => (e.currentTarget.style.borderColor = 'rgba(34,211,238,0.4)')}
              onBlur={e => (e.currentTarget.style.borderColor = 'rgba(55,65,81,0.5)')}
            />
          </div>

          {/* Repeat */}
          <div>
            <label className="block text-xs mb-1.5" style={{ color: 'rgba(100,116,139,0.7)' }}>Repeat</label>
            <div className="grid grid-cols-4 gap-1.5">
              {(['none', 'daily', 'weekly', 'custom'] as RepeatType[]).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setRepeatType(type)}
                  className="py-1.5 rounded-lg text-xs capitalize transition-all"
                  style={{
                    backgroundColor: repeatType === type ? 'rgba(34,211,238,0.15)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${repeatType === type ? 'rgba(34,211,238,0.3)' : 'rgba(55,65,81,0.4)'}`,
                    color: repeatType === type ? 'rgb(34,211,238)' : 'rgba(148,163,184,0.7)',
                  }}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Day picker for weekly/custom */}
            {(repeatType === 'weekly' || repeatType === 'custom') && (
              <div className="flex gap-1.5 mt-2.5">
                {DAY_LABELS.map((day, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => toggleDay(i)}
                    className="flex-1 py-1 rounded-md text-xs transition-all"
                    style={{
                      backgroundColor: customDays.includes(i) ? 'rgba(34,211,238,0.15)' : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${customDays.includes(i) ? 'rgba(34,211,238,0.3)' : 'rgba(55,65,81,0.3)'}`,
                      color: customDays.includes(i) ? 'rgb(34,211,238)' : 'rgba(100,116,139,0.7)',
                    }}
                  >
                    {day[0]}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg text-xs"
              style={{
                backgroundColor: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(55,65,81,0.4)',
                color: 'rgba(148,163,184,0.7)',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="flex-1 py-2 rounded-lg text-xs font-semibold transition-all"
              style={{
                backgroundColor: title.trim() ? 'rgba(34,211,238,0.15)' : 'rgba(34,211,238,0.05)',
                border: `1px solid ${title.trim() ? 'rgba(34,211,238,0.4)' : 'rgba(34,211,238,0.1)'}`,
                color: title.trim() ? 'rgb(34,211,238)' : 'rgba(34,211,238,0.3)',
              }}
            >
              Create Reminder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Dashboard ─────────────────────────────────────────────────────────────────
const ReminderDashboard: React.FC = () => {
  const {
    upcomingReminders,
    dueReminders,
    missedReminders,
    snoozedReminders,
    reminders,
    completeReminder,
    snoozeReminder,
    deleteReminder,
    createReminder,
    schedulerStatus,
    checkNow,
  } = useReminderEngine();

  const [showForm, setShowForm]   = useState(false);
  const [showDone, setShowDone]   = useState(false);

  const completedReminders = reminders
    .filter(r => r.status === 'completed')
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  const totalActive = dueReminders.length + upcomingReminders.length + missedReminders.length + snoozedReminders.length;

  return (
    <div
      className="flex flex-col h-full"
      style={{ backgroundColor: 'rgb(13,18,26)', minHeight: '100vh' }}
    >
      {/* ── Header ── */}
      <div
        className="flex items-center justify-between px-8 flex-shrink-0"
        style={{ height: '56px', borderBottom: '1px solid rgba(55,65,81,0.25)' }}
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold" style={{ color: 'rgb(226,232,240)', letterSpacing: '0.01em' }}>
            Reminders
          </span>
          {totalActive > 0 && (
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{
                backgroundColor: dueReminders.length > 0 ? 'rgba(251,191,36,0.15)' : 'rgba(34,211,238,0.1)',
                color: dueReminders.length > 0 ? 'rgb(251,191,36)' : 'rgb(34,211,238)',
              }}
            >
              {totalActive} active
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Scheduler dot */}
          <div className="flex items-center gap-1.5 mr-2">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{
                backgroundColor: schedulerStatus.isRunning ? 'rgb(74,222,128)' : 'rgb(248,113,113)',
                boxShadow: schedulerStatus.isRunning ? '0 0 4px rgb(74,222,128)' : 'none',
              }}
            />
            <span className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.45)' }}>
              {schedulerStatus.isRunning ? 'Engine running' : 'Engine off'}
            </span>
          </div>

          <button
            onClick={checkNow}
            className="text-xs px-3 py-1.5 rounded-lg transition-all"
            style={{
              backgroundColor: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(55,65,81,0.4)',
              color: 'rgba(255, 255, 255, 0.68)',
            }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.07)')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.04)')}
            title="Force check all reminders now"
          >
            Check now
          </button>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
            style={{
              backgroundColor: 'rgba(34,211,238,0.12)',
              border: '1px solid rgba(34,211,238,0.3)',
              color: 'rgb(34,211,238)',
            }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(34,211,238,0.2)')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'rgba(34,211,238,0.12)')}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <line x1="5" y1="1" x2="5" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="1" y1="5" x2="9" y2="5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            New Reminder
          </button>
        </div>
      </div>

      {/* ── 4-column board ── */}
      <div className="flex-1 overflow-hidden px-8 py-6">
        <div className="grid gap-6 h-full" style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr' }}>

          {/* UPCOMING */}
          <Column
            title="Upcoming"
            count={upcomingReminders.length}
            accent="rgb(34,211,238)"
            empty="No upcoming reminders"
          >
            {upcomingReminders.map(r => (
              <ReminderCard
                key={r.id}
                reminder={r}
                onComplete={completeReminder}
                onSnooze={snoozeReminder}
                onDelete={deleteReminder}
              />
            ))}
            {snoozedReminders.length > 0 && (
              <>
                <div className="flex items-center gap-2 my-3 px-1">
                  <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(167,139,250,0.2)' }} />
                  <span className="text-xs"          style={{ color: 'rgba(167,139,250,0.8)' }}>Snoozed</span>
                  <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(167,139,250,0.2)' }} />
                </div>
                {snoozedReminders.map(r => (
                  <ReminderCard
                    key={r.id}
                    reminder={r}
                    onComplete={completeReminder}
                    onSnooze={snoozeReminder}
                    onDelete={deleteReminder}
                  />
                ))}
              </>
            )}
          </Column>

          {/* DUE */}
          <Column
            title="Due Now"
            count={dueReminders.length}
            accent="rgb(251,191,36)"
            empty="Nothing due right now"
          >
            {dueReminders.map(r => (
              <ReminderCard
                key={r.id}
                reminder={r}
                onComplete={completeReminder}
                onSnooze={snoozeReminder}
                onDelete={deleteReminder}
              />
            ))}
          </Column>

          {/* MISSED */}
          <Column
            title="Missed"
            count={missedReminders.length}
            accent="rgb(248,113,113)"
            empty="No missed reminders"
          >
            {missedReminders.map(r => (
              <ReminderCard
                key={r.id}
                reminder={r}
                onComplete={completeReminder}
                onSnooze={snoozeReminder}
                onDelete={deleteReminder}
              />
            ))}
          </Column>

          {/* COMPLETED */}
          <Column
            title="Completed"
            count={completedReminders.length}
            accent="rgb(74,222,128)"
            empty="Nothing completed yet"
          >
            {completedReminders.slice(0, showDone ? 999 : 5).map(r => (
              <ReminderCard
                key={r.id}
                reminder={r}
                onComplete={completeReminder}
                onSnooze={snoozeReminder}
                onDelete={deleteReminder}
              />
            ))}
            {completedReminders.length > 5 && !showDone && (
              <button
                onClick={() => setShowDone(true)}
                className="w-full py-2 text-xs rounded-lg mt-1 transition-all"
                style={{
                  backgroundColor: 'rgba(74,222,128,0.05)',
                  border: '1px dashed rgba(74,222,128,0.2)',
                  color: 'rgba(74,222,128,0.5)',
                }}
                onMouseEnter={e => (e.currentTarget.style.color = 'rgb(74,222,128)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'rgba(74,222,128,0.5)')}
              >
                + {completedReminders.length - 5} more
              </button>
            )}
          </Column>
        </div>
      </div>

      {/* ── Add Reminder Form ── */}
      {showForm && (
        <AddReminderForm
          onClose={() => setShowForm(false)}
          onCreate={(title, scheduledAt, opts) => createReminder(title, scheduledAt, opts)}
        />
      )}
    </div>
  );
};

export default ReminderDashboard;
