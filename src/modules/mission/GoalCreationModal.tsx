import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGoalStore, GoalType, GoalPriority, GoalTimeframe } from '../../store/useGoalStore';
import { useHabitStore } from '../../store/useHabitStore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  backgroundColor: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: '9px',
  padding: '9px 13px',
  color: 'rgba(255, 255, 255, 0.96)',
  fontSize: '13px',
  fontWeight: 500,
  outline: 'none',
  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
};

const labelStyle: React.CSSProperties = {
  fontSize: '10px',
  fontWeight: 700,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: 'rgba(255, 255, 255, 0.68)',
  marginBottom: '7px',
  display: 'block',
};

type PillOption<T> = { value: T; label: string };

function PillGroup<T extends string>({
  options,
  value,
  onChange,
  accent = 'cyan',
}: {
  options: PillOption<T>[];
  value: T;
  onChange: (v: T) => void;
  accent?: 'cyan' | 'violet' | 'amber';
}) {
  const colors = {
    cyan: { active: 'rgba(34,211,238,0.15)', border: 'rgba(34,211,238,0.35)', text: 'rgb(34,211,238)' },
    violet: { active: 'rgba(167,139,250,0.15)', border: 'rgba(167,139,250,0.35)', text: 'rgb(167,139,250)' },
    amber: { active: 'rgba(251,191,36,0.15)', border: 'rgba(251,191,36,0.35)', text: 'rgb(251,191,36)' },
  };
  const c = colors[accent];
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
          style={
            value === o.value
              ? { backgroundColor: c.active, border: `1px solid ${c.border}`, color: c.text }
              : { backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(55,65,81,0.4)', color: 'rgba(100,116,139,0.7)' }
          }
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export const GoalCreationModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { addGoal } = useGoalStore();
  const { habits } = useHabitStore();
  const activeHabits = habits.filter((h) => h.active);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<GoalType>('outcome');
  const [priority, setPriority] = useState<GoalPriority>('important');
  const [timeframeType, setTimeframeType] = useState<GoalTimeframe>('month');
  const [sprintDays, setSprintDays] = useState(10);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [linkedHabits, setLinkedHabits] = useState<string[]>([]);

  // Auto-set dates when timeframe changes
  useEffect(() => {
    const now = new Date();
    const toLocal = (d: Date) =>
      new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0];

    if (timeframeType === 'week') {
      const end = new Date(now);
      end.setDate(now.getDate() + 7);
      setStartDate(toLocal(now));
      setEndDate(toLocal(end));
    } else if (timeframeType === 'month') {
      const end = new Date(now);
      end.setMonth(now.getMonth() + 1);
      setStartDate(toLocal(now));
      setEndDate(toLocal(end));
    } else if (timeframeType === 'year') {
      const end = new Date(now);
      end.setFullYear(now.getFullYear() + 1);
      setStartDate(toLocal(now));
      setEndDate(toLocal(end));
    } else if (timeframeType === 'sprint') {
      const end = new Date(now);
      end.setDate(now.getDate() + sprintDays);
      setStartDate(toLocal(now));
      setEndDate(toLocal(end));
    }
    // custom: user sets manually
  }, [timeframeType, sprintDays]);

  const toggleHabit = (id: string) => {
    setLinkedHabits((prev) =>
      prev.includes(id) ? prev.filter((h) => h !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !startDate || !endDate) return;
    addGoal({
      title: title.trim(),
      description: description.trim(),
      type,
      priority,
      timeframeType,
      sprintDays: timeframeType === 'sprint' ? sprintDays : undefined,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      linkedHabits,
    });
    resetAndClose();
  };

  const resetAndClose = () => {
    setTitle('');
    setDescription('');
    setType('outcome');
    setPriority('important');
    setTimeframeType('month');
    setSprintDays(10);
    setLinkedHabits([]);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)' }}
          onClick={(e) => e.target === e.currentTarget && resetAndClose()}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-lg mx-4 overflow-y-auto"
            style={{
              maxHeight: '90vh',
              background: 'linear-gradient(160deg, rgba(12,20,40,0.98), rgba(8,14,30,0.99))',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '18px',
              boxShadow: '0 0 80px rgba(34,211,238,0.07), 0 32px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)',
            }}
          >
            {/* Glow top accent */}
            <div style={{ height: '2px', background: 'linear-gradient(90deg, transparent, rgba(34,211,238,0.5), transparent)' }} />

            <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="overline-accent" style={{ marginBottom: '3px' }}>Mission Control</p>
                  <h2 style={{ fontSize: '18px', fontWeight: 800, color: 'rgba(255, 255, 255, 0.96)', letterSpacing: '-0.02em' }}>
                    Define Goal
                  </h2>
                </div>
                <button type="button" onClick={resetAndClose} style={{ color: 'rgba(255, 255, 255, 0.45)', fontSize: '18px', lineHeight: 1 }}>✕</button>
              </div>

              {/* Title */}
              <div>
                <label style={labelStyle}>Goal Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="What do you want to achieve?"
                  autoFocus
                  required
                  style={inputStyle}
                  className="form-input"
                />
              </div>

              {/* Description */}
              <div>
                <label style={labelStyle}>Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Why does this matter?"
                  rows={2}
                  style={{ ...inputStyle, resize: 'none' }}
                  className="form-input"
                />
              </div>

              {/* Type + Priority row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label style={labelStyle}>Goal Type</label>
                  <PillGroup<GoalType>
                    options={[
                      { value: 'outcome', label: 'Outcome' },
                      { value: 'process', label: 'Process' },
                    ]}
                    value={type}
                    onChange={setType}
                    accent="cyan"
                  />
                </div>
                <div>
                  <label style={labelStyle}>Priority</label>
                  <PillGroup<GoalPriority>
                    options={[
                      { value: 'critical', label: 'Critical' },
                      { value: 'important', label: 'Important' },
                      { value: 'passive', label: 'Passive' },
                    ]}
                    value={priority}
                    onChange={setPriority}
                    accent="amber"
                  />
                </div>
              </div>

              {/* Timeframe */}
              <div>
                <label style={labelStyle}>Timeframe</label>
                <PillGroup<GoalTimeframe>
                  options={[
                    { value: 'week', label: 'Week' },
                    { value: 'month', label: 'Month' },
                    { value: 'year', label: 'Year' },
                    { value: 'sprint', label: 'Sprint' },
                    { value: 'custom', label: 'Custom' },
                  ]}
                  value={timeframeType}
                  onChange={setTimeframeType}
                  accent="violet"
                />
                {timeframeType === 'sprint' && (
                  <div className="flex items-center gap-2 mt-3">
                    <span style={{ fontSize: '12px', color: 'rgba(148,163,184,0.6)' }}>Duration:</span>
                    <input
                      type="number"
                      min={1}
                      max={90}
                      value={sprintDays}
                      onChange={(e) => setSprintDays(Number(e.target.value))}
                      style={{ ...inputStyle, width: '72px', textAlign: 'center' }}
                    />
                    <span style={{ fontSize: '12px', color: 'rgba(148,163,184,0.6)' }}>days</span>
                  </div>
                )}
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label style={labelStyle}>Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                    style={{ ...inputStyle, colorScheme: 'dark' }}
                  />
                </div>
                <div>
                  <label style={labelStyle}>End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                    style={{ ...inputStyle, colorScheme: 'dark' }}
                  />
                </div>
              </div>

              {/* Habit Linking */}
              {activeHabits.length > 0 && (
                <div>
                  <label style={labelStyle}>Link Habits <span style={{ color: 'rgba(100,116,139,0.4)', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(auto-tracks progress)</span></label>
                  <div className="flex flex-wrap gap-2">
                    {activeHabits.map((h) => {
                      const selected = linkedHabits.includes(h.id);
                      return (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => toggleHabit(h.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all"
                          style={
                            selected
                              ? { backgroundColor: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.35)', color: 'rgb(167,139,250)' }
                              : { backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(55,65,81,0.4)', color: 'rgba(100,116,139,0.65)' }
                          }
                        >
                          <span>{h.icon}</span>
                          <span>{h.name}</span>
                          {selected && <span style={{ marginLeft: '2px', fontSize: '10px' }}>✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 cta-btn justify-center"
                  style={{ fontSize: '13px' }}
                >
                  Launch Goal
                </button>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="ghost-btn px-6"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default GoalCreationModal;
