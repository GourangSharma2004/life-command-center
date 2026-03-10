import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useScheduleStore, ScheduleBlock, TimeBlock, DayKey, DAY_LABELS, DAY_ORDER, getTodayKey, getActiveTimeBlock, timeToMinutes, getOrderedHabitIds } from '../../store/useScheduleStore';
import { useHabitStore } from '../../store/useHabitStore';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const BLOCK_COLORS = [
  'rgba(34,211,238,0.8)',
  'rgba(167,139,250,0.8)',
  'rgba(74,222,128,0.8)',
  'rgba(251,191,36,0.8)',
  'rgba(249,115,22,0.8)',
  'rgba(236,72,153,0.8)',
];

const BLOCK_COLORS_SOLID = [
  'rgb(34,211,238)',
  'rgb(167,139,250)',
  'rgb(74,222,128)',
  'rgb(251,191,36)',
  'rgb(249,115,22)',
  'rgb(236,72,153)',
];

// ─── Sub-components ──────────────────────────────────────────────────────────

const GlassCard: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; className?: string }> = ({ children, style, className }) => (
  <div
    className={className}
    style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '16px',
      padding: '20px',
      ...style,
    }}
  >
    {children}
  </div>
);

const DayPill: React.FC<{ day: DayKey; active: boolean; isToday: boolean; blockColor?: string; onClick?: () => void }> = ({ day, active, isToday, blockColor, onClick }) => (
  <button
    onClick={onClick}
    style={{
      width: 36, height: 36, borderRadius: '10px',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '11px', fontWeight: 700, letterSpacing: '0.02em',
      cursor: onClick ? 'pointer' : 'default',
      background: active
        ? (blockColor ? `${blockColor.replace('0.8)', '0.2)')}` : 'rgba(34,211,238,0.15)')
        : 'rgba(255,255,255,0.04)',
      border: isToday
        ? `2px solid ${blockColor ?? 'rgb(34,211,238)'}`
        : active
          ? `1px solid ${blockColor?.replace('0.8)', '0.4)') ?? 'rgba(34,211,238,0.3)'}`
          : '1px solid rgba(255,255,255,0.07)',
      color: active
        ? (blockColor?.replace('0.8)', '1)') ?? 'rgb(34,211,238)')
        : 'rgba(255,255,255,0.35)',
      transition: 'all 0.15s ease',
    }}
  >
    {DAY_LABELS[day].charAt(0)}
  </button>
);

// ─── Block Editor Modal ───────────────────────────────────────────────────────

interface BlockEditorProps {
  block?: ScheduleBlock;
  existingDays: DayKey[];
  onSave: (data: Omit<ScheduleBlock, 'id' | 'createdAt'>) => void;
  onClose: () => void;
}

const BlockEditor: React.FC<BlockEditorProps> = ({ block, existingDays, onSave, onClose }) => {
  const { habits } = useHabitStore();
  const activeHabits = habits.filter(h => h.active);

  const [name, setName] = useState(block?.name ?? '');
  const [description, setDescription] = useState(block?.description ?? '');
  const [selectedDays, setSelectedDays] = useState<DayKey[]>(block?.days ?? []);
  const [selectedHabits, setSelectedHabits] = useState<string[]>(block?.habitIds ?? []);
  const [selectedColor, setSelectedColor] = useState(block?.color ?? BLOCK_COLORS[0]);

  const toggleDay = (day: DayKey) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(prev => prev.filter(d => d !== day));
    } else {
      setSelectedDays(prev => [...prev, day]);
    }
  };

  const toggleHabit = (id: string) => {
    setSelectedHabits(prev => prev.includes(id) ? prev.filter(h => h !== id) : [...prev, id]);
  };

  const handleSave = () => {
    if (!name.trim() || selectedDays.length === 0) return;
    onSave({ name: name.trim(), description: description.trim(), color: selectedColor, days: selectedDays, habitIds: selectedHabits, timeBlocks: block?.timeBlocks ?? [] });
    onClose();
  };

  const unavailableDays = existingDays.filter(d => !block?.days.includes(d));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 16, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: 16, opacity: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        onClick={e => e.stopPropagation()}
        style={{
          width: 520, maxHeight: '85vh',
          background: 'rgb(10,15,28)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '20px',
          boxShadow: '0 24px 80px rgba(0,0,0,0.7)',
          overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'rgba(255,255,255,0.96)' }}>
              {block ? 'Edit Schedule Block' : 'New Schedule Block'}
            </h3>
            <button onClick={onClose} style={{ color: 'rgba(255,255,255,0.4)', fontSize: '18px', lineHeight: 1, cursor: 'pointer' }}>✕</button>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Name */}
          <div>
            <label style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', display: 'block', marginBottom: 8 }}>Block Name</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Weekday Routine"
              style={{
                width: '100%', padding: '10px 14px', borderRadius: '10px',
                background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                color: 'rgba(255,255,255,0.92)', fontSize: '14px', outline: 'none',
                boxSizing: 'border-box',
              }}
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', display: 'block', marginBottom: 8 }}>Description <span style={{ opacity: 0.5 }}>(optional)</span></label>
            <input
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="e.g. High-focus work days"
              style={{
                width: '100%', padding: '10px 14px', borderRadius: '10px',
                background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                color: 'rgba(255,255,255,0.92)', fontSize: '13px', outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Color */}
          <div>
            <label style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', display: 'block', marginBottom: 8 }}>Color</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {BLOCK_COLORS_SOLID.map((c, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedColor(BLOCK_COLORS[i])}
                  style={{
                    width: 26, height: 26, borderRadius: '8px',
                    background: c,
                    border: selectedColor === BLOCK_COLORS[i] ? '2px solid white' : '2px solid transparent',
                    cursor: 'pointer',
                    boxShadow: selectedColor === BLOCK_COLORS[i] ? `0 0 10px ${c}` : 'none',
                    transition: 'all 0.15s',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Days */}
          <div>
            <label style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', display: 'block', marginBottom: 8 }}>Days</label>
            <div style={{ display: 'flex', gap: 6 }}>
              {DAY_ORDER.map(day => {
                const taken = unavailableDays.includes(day);
                const active = selectedDays.includes(day);
                return (
                  <button
                    key={day}
                    onClick={() => !taken && toggleDay(day)}
                    style={{
                      width: 44, height: 40, borderRadius: '10px',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      fontSize: '11px', fontWeight: 700,
                      background: active ? selectedColor.replace('0.8)', '0.15)') : 'rgba(255,255,255,0.04)',
                      border: active ? `1px solid ${selectedColor.replace('0.8)', '0.5)')}` : '1px solid rgba(255,255,255,0.07)',
                      color: taken ? 'rgba(255,255,255,0.15)' : active ? selectedColor.replace('0.8)', '1)') : 'rgba(255,255,255,0.5)',
                      cursor: taken ? 'not-allowed' : 'pointer',
                      opacity: taken ? 0.5 : 1,
                      transition: 'all 0.15s',
                    }}
                  >
                    {DAY_LABELS[day]}
                  </button>
                );
              })}
            </div>
            {selectedDays.length === 0 && <p style={{ fontSize: '11px', color: 'rgba(248,113,113,0.8)', marginTop: 6 }}>Select at least one day</p>}
          </div>

          {/* Habits */}
          <div>
            <label style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', display: 'block', marginBottom: 8 }}>
              Habits <span style={{ color: 'rgba(255,255,255,0.25)', textTransform: 'none', letterSpacing: 0 }}>— select which appear on these days</span>
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {activeHabits.map(habit => {
                const checked = selectedHabits.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    onClick={() => toggleHabit(habit.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '9px 12px', borderRadius: '10px',
                      background: checked ? selectedColor.replace('0.8)', '0.08)') : 'rgba(255,255,255,0.03)',
                      border: checked ? `1px solid ${selectedColor.replace('0.8)', '0.25)')}` : '1px solid rgba(255,255,255,0.06)',
                      cursor: 'pointer', textAlign: 'left', transition: 'all 0.12s',
                    }}
                  >
                    <span style={{
                      width: 18, height: 18, borderRadius: '5px', flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: checked ? selectedColor.replace('0.8)', '0.3)') : 'rgba(255,255,255,0.06)',
                      border: checked ? `1px solid ${selectedColor.replace('0.8)', '0.6)')}` : '1px solid rgba(255,255,255,0.12)',
                      fontSize: '10px', color: checked ? selectedColor.replace('0.8)', '1)') : 'transparent',
                    }}>
                      {checked ? '✓' : ''}
                    </span>
                    <span style={{ fontSize: '13px' }}>{habit.icon}</span>
                    <span style={{ fontSize: '13px', fontWeight: checked ? 600 : 400, color: checked ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.6)' }}>
                      {habit.name}
                    </span>
                    {habit.isPriority && (
                      <span style={{ marginLeft: 'auto', fontSize: '10px', color: 'rgb(251,191,36)' }}>★</span>
                    )}
                  </button>
                );
              })}
              {activeHabits.length === 0 && (
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', padding: '12px 0' }}>No active habits found. Add habits first.</p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button onClick={onClose} style={{ padding: '9px 18px', borderRadius: '10px', fontSize: '13px', fontWeight: 600, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim() || selectedDays.length === 0}
            style={{
              padding: '9px 22px', borderRadius: '10px', fontSize: '13px', fontWeight: 700,
              background: (!name.trim() || selectedDays.length === 0) ? 'rgba(34,211,238,0.1)' : 'linear-gradient(135deg, rgba(34,211,238,0.3), rgba(167,139,250,0.2))',
              border: '1px solid rgba(34,211,238,0.3)',
              color: (!name.trim() || selectedDays.length === 0) ? 'rgba(34,211,238,0.35)' : 'rgb(34,211,238)',
              cursor: (!name.trim() || selectedDays.length === 0) ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {block ? 'Save Changes' : 'Create Block'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ─── Time Block Row (inline editor inside card) ───────────────────────────────

const TimeBlockRow: React.FC<{
  tb: TimeBlock;
  blockId: string;
  blockColor: string;
  isActiveTb: boolean;
  onDelete: () => void;
}> = ({ tb, blockId, blockColor, isActiveTb, onDelete }) => {
  const { habits } = useHabitStore();
  const { updateTimeBlock } = useScheduleStore();
  const [editingHabits, setEditingHabits] = useState(false);
  const activeHabits = habits.filter(h => h.active);
  const linkedHabits = activeHabits.filter(h => tb.linkedHabits.includes(h.id));

  const toggleHabit = (id: string) => {
    const next = tb.linkedHabits.includes(id)
      ? tb.linkedHabits.filter(h => h !== id)
      : [...tb.linkedHabits, id];
    updateTimeBlock(blockId, tb.id, { linkedHabits: next });
  };

  return (
    <div style={{
      position: 'relative',
      paddingLeft: 16,
      borderLeft: `2px solid ${isActiveTb ? blockColor : 'rgba(255,255,255,0.1)'}`,
      marginBottom: 2,
    }}>
      {isActiveTb && (
        <motion.div
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{
            position: 'absolute', left: -5, top: '50%', transform: 'translateY(-50%)',
            width: 8, height: 8, borderRadius: '50%',
            background: blockColor, boxShadow: `0 0 8px ${blockColor}`,
          }}
        />
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0' }}>
        {/* Time range */}
        <span style={{
          fontSize: '11px', fontWeight: 700, fontVariantNumeric: 'tabular-nums',
          color: isActiveTb ? blockColor : 'rgba(255,255,255,0.35)',
          minWidth: 90, flexShrink: 0,
          fontFamily: "'JetBrains Mono', monospace",
        }}>
          {tb.startTime} – {tb.endTime}
        </span>
        {/* Title */}
        <span style={{ fontSize: '13px', fontWeight: 600, color: isActiveTb ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.65)', flex: 1 }}>
          {tb.title}
        </span>
        {/* Habit chips */}
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
          {linkedHabits.map(h => (
            <span key={h.id} style={{
              fontSize: '11px', padding: '2px 7px', borderRadius: '99px',
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
              color: 'rgba(255,255,255,0.6)',
            }}>{h.icon} {h.name}</span>
          ))}
          {linkedHabits.length === 0 && (
            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.2)', fontStyle: 'italic' }}>no habits</span>
          )}
        </div>
        {/* Actions */}
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          <button
            onClick={() => setEditingHabits(v => !v)}
            style={{
              padding: '3px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 600,
              background: editingHabits ? blockColor.replace('1)', '0.15)') : 'rgba(255,255,255,0.05)',
              border: `1px solid ${editingHabits ? blockColor.replace('1)', '0.4)') : 'rgba(255,255,255,0.08)'}`,
              color: editingHabits ? blockColor : 'rgba(255,255,255,0.45)', cursor: 'pointer',
            }}
          >
            {editingHabits ? 'Done' : 'Habits'}
          </button>
          <button
            onClick={onDelete}
            style={{ padding: '3px 6px', borderRadius: '6px', fontSize: '10px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.12)', color: 'rgba(252,165,165,0.6)', cursor: 'pointer' }}
          >✕</button>
        </div>
      </div>

      {/* Habit picker */}
      <AnimatePresence>
        {editingHabits && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            style={{ overflow: 'hidden', paddingBottom: 8 }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, paddingTop: 4 }}>
              {activeHabits.map(h => {
                const checked = tb.linkedHabits.includes(h.id);
                return (
                  <button
                    key={h.id}
                    onClick={() => toggleHabit(h.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 5,
                      padding: '4px 10px', borderRadius: '99px', fontSize: '12px',
                      background: checked ? blockColor.replace('1)', '0.15)') : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${checked ? blockColor.replace('1)', '0.4)') : 'rgba(255,255,255,0.07)'}`,
                      color: checked ? blockColor : 'rgba(255,255,255,0.5)',
                      cursor: 'pointer', transition: 'all 0.12s',
                    }}
                  >
                    {checked && <span style={{ fontSize: '9px' }}>✓</span>}
                    <span>{h.icon}</span>
                    <span>{h.name}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── Add Time Block Form ──────────────────────────────────────────────────────

const AddTimeBlockForm: React.FC<{ blockId: string; blockColor: string; existingBlocks: TimeBlock[]; onDone: () => void }> = ({ blockId, blockColor, existingBlocks, onDone }) => {
  const { addTimeBlock } = useScheduleStore();
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('06:00');
  const [endTime, setEndTime] = useState('08:00');

  const inputStyle: React.CSSProperties = {
    padding: '7px 10px', borderRadius: '8px', fontSize: '12px',
    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
    color: 'rgba(255,255,255,0.9)', outline: 'none', colorScheme: 'dark' as const,
  };

  const newStart = timeToMinutes(startTime);
  const newEnd = timeToMinutes(endTime);
  const invalidRange = newStart >= newEnd;
  const overlappingBlock = !invalidRange
    ? existingBlocks.find(tb => {
        const s = timeToMinutes(tb.startTime);
        const e = timeToMinutes(tb.endTime);
        return newStart < e && newEnd > s;
      })
    : undefined;
  const hasError = invalidRange || !!overlappingBlock;

  const handleAdd = () => {
    if (!title.trim() || hasError) return;
    addTimeBlock(blockId, { title: title.trim(), startTime, endTime, linkedHabits: [] });
    onDone();
  };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.18 }}
      style={{
        overflow: 'hidden', marginTop: 8,
        padding: '12px 14px', borderRadius: '10px',
        background: 'rgba(255,255,255,0.03)', border: `1px dashed ${blockColor.replace('1)', '0.3)')}`,
      }}
    >
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Block title (e.g. Deep Work)"
          style={{ ...inputStyle, flex: 1, minWidth: 140 }}
          autoFocus
          onKeyDown={e => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') onDone(); }}
        />
        <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} style={{ ...inputStyle, width: 100 }} />
        <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>→</span>
        <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} style={{ ...inputStyle, width: 100 }} />
        <button
          onClick={handleAdd}
          disabled={!title.trim() || hasError}
          style={{
            padding: '7px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 700,
            background: blockColor.replace('1)', '0.2)'), border: `1px solid ${blockColor.replace('1)', '0.4)')}`,
            color: blockColor, cursor: (!title.trim() || hasError) ? 'not-allowed' : 'pointer',
            opacity: (!title.trim() || hasError) ? 0.45 : 1,
          }}
        >Add</button>
        <button onClick={onDone} style={{ padding: '7px 10px', borderRadius: '8px', fontSize: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}>✕</button>
      </div>
      {invalidRange && (
        <p style={{ fontSize: '11px', color: 'rgba(248,113,113,0.8)', marginTop: 5 }}>End time must be after start time</p>
      )}
      {overlappingBlock && (
        <p style={{ fontSize: '11px', color: 'rgba(248,113,113,0.8)', marginTop: 5 }}>
          Overlaps with <strong style={{ color: 'rgb(252,165,165)' }}>{overlappingBlock.title}</strong> ({overlappingBlock.startTime}–{overlappingBlock.endTime})
        </p>
      )}
    </motion.div>
  );
};

// ─── Schedule Block Card ──────────────────────────────────────────────────────

const BlockCard: React.FC<{ block: ScheduleBlock; isActive: boolean; onEdit: () => void; onDelete: () => void }> = ({ block, isActive, onEdit, onDelete }) => {
  const { habits } = useHabitStore();
  const { deleteTimeBlock } = useScheduleStore();
  const solidColor = block.color.replace('0.8)', '1)');
  const dimColor = block.color.replace('0.8)', '0.15)');
  const borderColor = block.color.replace('0.8)', '0.3)');
  const [showAddTb, setShowAddTb] = useState(false);

  // Tick to re-render and update active time block highlight every 30s
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  const sortedTimeBlocks = [...block.timeBlocks].sort(
    (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
  );
  const activeTb = isActive ? getActiveTimeBlock(block.timeBlocks) : undefined;

  // Flat habit mode (no time blocks)
  const flatHabits = habits.filter(h => block.habitIds.includes(h.id));
  const totalHabitCount = block.timeBlocks.length > 0
    ? getOrderedHabitIds(block).length
    : flatHabits.length;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      style={{
        background: isActive ? `linear-gradient(135deg, ${dimColor}, rgba(255,255,255,0.02))` : 'rgba(255,255,255,0.02)',
        border: `1px solid ${isActive ? borderColor : 'rgba(255,255,255,0.07)'}`,
        borderRadius: '16px',
        padding: '20px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Active glow line */}
      {isActive && (
        <div style={{
          position: 'absolute', top: 0, left: '15%', right: '15%', height: '2px',
          background: `linear-gradient(90deg, transparent, ${solidColor}, transparent)`,
          borderRadius: '2px',
        }} />
      )}

      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: solidColor, boxShadow: `0 0 8px ${solidColor}`, flexShrink: 0 }} />
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'rgba(255,255,255,0.96)', letterSpacing: '-0.01em' }}>
              {block.name}
            </h3>
            {isActive && (
              <span style={{
                fontSize: '9px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
                padding: '2px 7px', borderRadius: '99px',
                background: block.color.replace('0.8)', '0.15)'),
                border: `1px solid ${block.color.replace('0.8)', '0.35)')}`,
                color: solidColor,
              }}>
                Today
              </span>
            )}
            {isActive && activeTb && (
              <span style={{
                fontSize: '9px', fontWeight: 700, letterSpacing: '0.06em',
                padding: '2px 7px', borderRadius: '99px',
                background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
                color: 'rgba(255,255,255,0.6)',
              }}>
                Now: {activeTb.title}
              </span>
            )}
          </div>
          {block.description && (
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.38)', marginLeft: 16 }}>{block.description}</p>
          )}
        </div>
        <div style={{ display: 'flex', gap: 6, flexShrink: 0, marginLeft: 12 }}>
          <button onClick={onEdit} style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '11px', fontWeight: 600, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.55)', cursor: 'pointer' }}>Edit</button>
          <button onClick={onDelete} style={{ padding: '6px 10px', borderRadius: '8px', fontSize: '11px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', color: 'rgba(252,165,165,0.7)', cursor: 'pointer' }}>✕</button>
        </div>
      </div>

      {/* Days row */}
      <div style={{ display: 'flex', gap: 5, marginBottom: 16 }}>
        {DAY_ORDER.map(day => (
          <DayPill
            key={day}
            day={day}
            active={block.days.includes(day)}
            isToday={day === getTodayKey() && block.days.includes(day)}
            blockColor={solidColor}
          />
        ))}
      </div>

      {/* ── Timeline section ── */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <p style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.28)' }}>
            {block.timeBlocks.length > 0 ? `${block.timeBlocks.length} Time Block${block.timeBlocks.length !== 1 ? 's' : ''} · ${totalHabitCount} Habit${totalHabitCount !== 1 ? 's' : ''}` : `${totalHabitCount} Habit${totalHabitCount !== 1 ? 's' : ''} (no time blocks)`}
          </p>
          <button
            onClick={() => setShowAddTb(v => !v)}
            style={{
              display: 'flex', alignItems: 'center', gap: 4,
              padding: '4px 10px', borderRadius: '7px', fontSize: '11px', fontWeight: 600,
              background: showAddTb ? block.color.replace('0.8)', '0.12)') : 'rgba(255,255,255,0.04)',
              border: `1px solid ${showAddTb ? block.color.replace('0.8)', '0.35)') : 'rgba(255,255,255,0.08)'}`,
              color: showAddTb ? solidColor : 'rgba(255,255,255,0.45)', cursor: 'pointer',
            }}
          >
            + Time Block
          </button>
        </div>

        {/* Add time block form */}
        <AnimatePresence>
          {showAddTb && (
            <AddTimeBlockForm
              blockId={block.id}
              blockColor={solidColor}
              existingBlocks={block.timeBlocks}
              onDone={() => setShowAddTb(false)}
            />
          )}
        </AnimatePresence>

        {/* Timeline list */}
        {sortedTimeBlocks.length > 0 ? (
          <div style={{ marginTop: showAddTb ? 10 : 0 }}>
            {sortedTimeBlocks.map(tb => (
              <TimeBlockRow
                key={tb.id}
                tb={tb}
                blockId={block.id}
                blockColor={solidColor}
                isActiveTb={activeTb?.id === tb.id}
                onDelete={() => deleteTimeBlock(block.id, tb.id)}
              />
            ))}
          </div>
        ) : block.timeBlocks.length === 0 && flatHabits.length > 0 ? (
          // Flat mode — no time blocks, show plain habit chips
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: showAddTb ? 10 : 0 }}>
            {flatHabits.map(habit => (
              <span key={habit.id} style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '4px 10px', borderRadius: '99px',
                background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                fontSize: '12px', color: 'rgba(255,255,255,0.72)',
              }}>
                <span>{habit.icon}</span><span>{habit.name}</span>
              </span>
            ))}
          </div>
        ) : !showAddTb ? (
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.2)', fontStyle: 'italic' }}>
            No habits or time blocks — click Edit to assign habits, or + Time Block to build a timeline
          </p>
        ) : null}
      </div>
    </motion.div>
  );
};

// ─── Weekly Overview Strip ────────────────────────────────────────────────────

const WeeklyStrip: React.FC = () => {
  const { blocks } = useScheduleStore();
  const todayKey = getTodayKey();

  return (
    <GlassCard style={{ padding: '16px 20px' }}>
      <p style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', marginBottom: 12 }}>Weekly Overview</p>
      <div style={{ display: 'flex', gap: 6 }}>
        {DAY_ORDER.map(day => {
          const block = blocks.find(b => b.days.includes(day));
          const isToday = day === todayKey;
          const habitCount = block?.habitIds.length ?? 0;

          return (
            <div
              key={day}
              style={{
                flex: 1, borderRadius: '12px', padding: '10px 6px',
                background: block
                  ? block.color.replace('0.8)', '0.08)')
                  : 'rgba(255,255,255,0.02)',
                border: isToday
                  ? `2px solid ${block?.color.replace('0.8)', '0.6)') ?? 'rgba(255,255,255,0.2)'}`
                  : `1px solid ${block ? block.color.replace('0.8)', '0.15)') : 'rgba(255,255,255,0.05)'}`,
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                position: 'relative',
              }}
            >
              {isToday && (
                <div style={{
                  position: 'absolute', top: -1, left: '25%', right: '25%', height: '2px',
                  background: `linear-gradient(90deg, transparent, ${block?.color.replace('0.8)', '1)') ?? 'rgb(34,211,238)'}, transparent)`,
                }} />
              )}
              <span style={{
                fontSize: '10px', fontWeight: isToday ? 800 : 600,
                color: isToday ? (block?.color.replace('0.8)', '1)') ?? 'rgb(34,211,238)') : 'rgba(255,255,255,0.45)',
              }}>
                {DAY_LABELS[day]}
              </span>
              {block ? (
                <>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: block.color.replace('0.8)', '1)'), boxShadow: `0 0 6px ${block.color.replace('0.8)', '1)')}` }} />
                  <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.35)', textAlign: 'center', lineHeight: 1.2 }}>
                    {habitCount}h
                  </span>
                </>
              ) : (
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
              )}
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {blocks.map(block => (
          <div key={block.id} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: block.color.replace('0.8)', '1)') }} />
            <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.45)' }}>{block.name}</span>
          </div>
        ))}
      </div>
    </GlassCard>
  );
};

// ─── Main ScheduleDashboard ───────────────────────────────────────────────────

const ScheduleDashboard: React.FC = () => {
  const { blocks, scheduleEnabled, customModeActive, addBlock, updateBlock, deleteBlock, toggleScheduleEnabled, setCustomMode, getBlockForDay } = useScheduleStore();
  const { habits } = useHabitStore();
  const todayKey = getTodayKey();
  const todayBlock = getBlockForDay(todayKey);

  const [showEditor, setShowEditor] = useState(false);
  const [editingBlock, setEditingBlock] = useState<ScheduleBlock | undefined>(undefined);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const allAssignedDays = blocks.flatMap(b => b.days);

  const handleEdit = (block: ScheduleBlock) => {
    setEditingBlock(block);
    setShowEditor(true);
  };

  const handleNew = () => {
    setEditingBlock(undefined);
    setShowEditor(true);
  };

  const handleSave = (data: Omit<ScheduleBlock, 'id' | 'createdAt'>) => {
    if (editingBlock) {
      updateBlock(editingBlock.id, data);
    } else {
      addBlock(data);
    }
  };

  const handleDelete = (id: string) => {
    deleteBlock(id);
    setDeletingId(null);
  };

  const unassignedDaysCount = 7 - new Set(allAssignedDays).size;
  const totalHabitsToday = todayBlock?.habitIds.length ?? (scheduleEnabled ? 0 : habits.filter(h => h.active).length);

  return (
    <>
      {/* ── Header ── */}
      <div
        style={{
          padding: '20px 32px 18px',
          background: 'linear-gradient(180deg, rgba(10,18,36,0.6) 0%, transparent 100%)',
          borderBottom: '1px solid rgba(255,255,255,0.055)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(34,211,238,0.8)' }}>
                Life Command Center
              </span>
            </div>
            <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'rgba(255,255,255,0.96)', letterSpacing: '-0.02em', lineHeight: 1, marginBottom: 6 }}>
              Schedule
            </h1>
            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.38)', letterSpacing: '0.01em' }}>
              Define your life rhythm — control what habits appear on which days
            </p>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', alignItems: 'stretch', gap: 24 }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '24px', fontWeight: 800, color: 'rgba(255,255,255,0.96)', lineHeight: 1, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>
                {blocks.length}
              </div>
              <p style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(100,116,139,0.6)', marginTop: 3 }}>Blocks</p>
            </div>
            <div style={{ width: 1, background: 'rgba(255,255,255,0.06)' }} />
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '24px', fontWeight: 800, color: todayBlock ? 'rgba(74,222,128,0.9)' : 'rgba(255,255,255,0.4)', lineHeight: 1, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>
                {totalHabitsToday}
              </div>
              <p style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(100,116,139,0.6)', marginTop: 3 }}>Today's Habits</p>
            </div>
            <div style={{ width: 1, background: 'rgba(255,255,255,0.06)' }} />
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '24px', fontWeight: 800, color: unassignedDaysCount > 0 ? 'rgba(251,191,36,0.9)' : 'rgba(74,222,128,0.9)', lineHeight: 1, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>
                {unassignedDaysCount}
              </div>
              <p style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(100,116,139,0.6)', marginTop: 3 }}>Unscheduled Days</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div style={{ padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Control bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {/* Schedule toggle */}
          <div
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 16px', borderRadius: '12px',
              background: scheduleEnabled ? 'rgba(74,222,128,0.08)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${scheduleEnabled ? 'rgba(74,222,128,0.25)' : 'rgba(255,255,255,0.08)'}`,
            }}
          >
            <div>
              <p style={{ fontSize: '12px', fontWeight: 700, color: scheduleEnabled ? 'rgb(74,222,128)' : 'rgba(255,255,255,0.55)' }}>
                {scheduleEnabled ? 'Schedule Active' : 'Schedule Off'}
              </p>
              <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.28)', marginTop: 1 }}>
                {scheduleEnabled ? 'Today tab loads from schedule' : 'Today tab shows all habits'}
              </p>
            </div>
            <button
              onClick={toggleScheduleEnabled}
              style={{
                width: 38, height: 22, borderRadius: '99px', position: 'relative',
                background: scheduleEnabled ? 'rgba(74,222,128,0.7)' : 'rgba(255,255,255,0.12)',
                border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                flexShrink: 0,
              }}
            >
              <motion.div
                animate={{ x: scheduleEnabled ? 17 : 2 }}
                transition={{ duration: 0.18, ease: 'easeInOut' }}
                style={{ position: 'absolute', top: 3, width: 16, height: 16, borderRadius: '50%', background: 'white' }}
              />
            </button>
          </div>

          {/* Custom mode override */}
          {scheduleEnabled && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 16px', borderRadius: '12px',
                background: customModeActive ? 'rgba(167,139,250,0.08)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${customModeActive ? 'rgba(167,139,250,0.25)' : 'rgba(255,255,255,0.08)'}`,
              }}
            >
              <div>
                <p style={{ fontSize: '12px', fontWeight: 700, color: customModeActive ? 'rgb(167,139,250)' : 'rgba(255,255,255,0.55)' }}>
                  Custom Mode
                </p>
                <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.28)', marginTop: 1 }}>
                  Override schedule for today
                </p>
              </div>
              <button
                onClick={() => setCustomMode(!customModeActive)}
                style={{
                  width: 38, height: 22, borderRadius: '99px', position: 'relative',
                  background: customModeActive ? 'rgba(167,139,250,0.7)' : 'rgba(255,255,255,0.12)',
                  border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                  flexShrink: 0,
                }}
              >
                <motion.div
                  animate={{ x: customModeActive ? 17 : 2 }}
                  transition={{ duration: 0.18, ease: 'easeInOut' }}
                  style={{ position: 'absolute', top: 3, width: 16, height: 16, borderRadius: '50%', background: 'white' }}
                />
              </button>
            </motion.div>
          )}

          {/* Today's active block badge */}
          {scheduleEnabled && todayBlock && !customModeActive && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{
                display: 'flex', alignItems: 'center', gap: 7,
                padding: '8px 14px', borderRadius: '99px',
                background: todayBlock.color.replace('0.8)', '0.1)'),
                border: `1px solid ${todayBlock.color.replace('0.8)', '0.3)')}`,
              }}
            >
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: todayBlock.color.replace('0.8)', '1)'), boxShadow: `0 0 8px ${todayBlock.color.replace('0.8)', '1)')}` }} />
              <span style={{ fontSize: '12px', fontWeight: 600, color: todayBlock.color.replace('0.8)', '1)') }}>
                Today: {todayBlock.name}
              </span>
            </motion.div>
          )}

          {/* New block button */}
          <button
            onClick={handleNew}
            style={{
              marginLeft: 'auto',
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '10px 18px', borderRadius: '12px', fontSize: '13px', fontWeight: 700,
              background: 'linear-gradient(135deg, rgba(34,211,238,0.15), rgba(167,139,250,0.1))',
              border: '1px solid rgba(34,211,238,0.3)',
              color: 'rgb(34,211,238)', cursor: 'pointer',
            }}
          >
            <span style={{ fontSize: '16px', lineHeight: 1 }}>+</span> New Block
          </button>
        </div>

        {/* Weekly strip */}
        <WeeklyStrip />

        {/* Block cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <AnimatePresence mode="popLayout">
            {blocks.map(block => (
              deletingId === block.id ? (
                <motion.div
                  key={`confirm-${block.id}`}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{
                    padding: '16px 20px', borderRadius: '14px',
                    background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  }}
                >
                  <span style={{ fontSize: '13px', color: 'rgba(252,165,165,0.85)' }}>
                    Remove <strong style={{ color: 'rgb(252,165,165)' }}>{block.name}</strong> permanently?
                  </span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => handleDelete(block.id)} style={{ padding: '7px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, background: 'rgba(239,68,68,0.18)', border: '1px solid rgba(239,68,68,0.3)', color: 'rgb(252,165,165)', cursor: 'pointer' }}>Remove</button>
                    <button onClick={() => setDeletingId(null)} style={{ padding: '7px 14px', borderRadius: '8px', fontSize: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}>Cancel</button>
                  </div>
                </motion.div>
              ) : (
                <BlockCard
                  key={block.id}
                  block={block}
                  isActive={block.days.includes(todayKey) && scheduleEnabled && !customModeActive}
                  onEdit={() => handleEdit(block)}
                  onDelete={() => setDeletingId(block.id)}
                />
              )
            ))}
          </AnimatePresence>

          {blocks.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                padding: '48px 24px', textAlign: 'center',
                background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: '16px',
              }}
            >
              <p style={{ fontSize: '32px', marginBottom: 12 }}>📅</p>
              <p style={{ fontSize: '15px', fontWeight: 600, color: 'rgba(255,255,255,0.55)', marginBottom: 6 }}>No schedule blocks yet</p>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.28)', marginBottom: 20 }}>Create blocks to define your weekly rhythm</p>
              <button
                onClick={handleNew}
                style={{ padding: '10px 22px', borderRadius: '12px', fontSize: '13px', fontWeight: 700, background: 'rgba(34,211,238,0.12)', border: '1px solid rgba(34,211,238,0.25)', color: 'rgb(34,211,238)', cursor: 'pointer' }}
              >
                + Create First Block
              </button>
            </motion.div>
          )}
        </div>

        {/* Info note */}
        {unassignedDaysCount > 0 && blocks.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              padding: '12px 16px', borderRadius: '10px',
              background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.15)',
              display: 'flex', alignItems: 'center', gap: 10,
            }}
          >
            <span style={{ fontSize: '14px' }}>⚠️</span>
            <p style={{ fontSize: '12px', color: 'rgba(251,191,36,0.8)' }}>
              {unassignedDaysCount} day{unassignedDaysCount > 1 ? 's are' : ' is'} not covered by any schedule block. The full habit list will be shown on those days.
            </p>
          </motion.div>
        )}
      </div>

      {/* Block Editor Modal */}
      <AnimatePresence>
        {showEditor && (
          <BlockEditor
            block={editingBlock}
            existingDays={allAssignedDays.filter(d => !editingBlock?.days.includes(d))}
            onSave={handleSave}
            onClose={() => { setShowEditor(false); setEditingBlock(undefined); }}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default ScheduleDashboard;
