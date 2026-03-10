import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHabitStore, Habit } from '../store/useHabitStore';

const ICONS = ['💪','📖','🧘','🎯','✍️','📵','🌙','🚶','🎨','🎵','🍎','💧','☀️','🌱','📚','🏃','🚴','🧠','💼','🛏️'];

// Tiny SVG icons — no emoji buttons
const IconPencil = () => (
  <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 2l3 3-9 9H2v-3l9-9z" />
  </svg>
);
const IconPower = () => (
  <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M6 2a6 6 0 1 0 4 0" /><line x1="8" y1="1" x2="8" y2="8" />
  </svg>
);
const IconTrash = () => (
  <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 5 13 5" /><path d="M6 5V3h4v2" /><path d="M5 5l.8 8h4.4l.8-8" />
  </svg>
);
const IconCheck = () => (
  <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="2 8 6 12 14 4" />
  </svg>
);
const IconX = () => (
  <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <line x1="3" y1="3" x2="13" y2="13" /><line x1="13" y1="3" x2="3" y2="13" />
  </svg>
);

const ANIM_ITEM = {
  initial: { opacity: 0, height: 0 },
  animate: { opacity: 1, height: 'auto' },
  exit: { opacity: 0, height: 0 },
  transition: { duration: 0.18, ease: 'easeInOut' as const },
};

interface HabitItemProps {
  habit: Habit;
  onEdit: (id: string, updates: Partial<Habit>) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
  index: number;
}

const HabitItem: React.FC<HabitItemProps> = ({ habit, onEdit, onDelete, onToggleActive }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(habit.name);
  const [editIconIdx, setEditIconIdx] = useState(ICONS.indexOf(habit.icon) >= 0 ? ICONS.indexOf(habit.icon) : 0);
  const [pendingDelete, setPendingDelete] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync if parent updates (e.g. undo)
  useEffect(() => { setEditName(habit.name); }, [habit.name]);

  const handleSave = () => {
    if (editName.trim()) {
      onEdit(habit.id, { name: editName.trim(), icon: ICONS[editIconIdx] });
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditName(habit.name);
    setEditIconIdx(ICONS.indexOf(habit.icon) >= 0 ? ICONS.indexOf(habit.icon) : 0);
    setIsEditing(false);
  };

  const cycleIcon = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = (editIconIdx + 1) % ICONS.length;
    setEditIconIdx(next);
  };

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
      className="group relative"
      style={{ opacity: habit.active ? 1 : 0.45 }}
    >
      <div
        className="flex items-center gap-2 px-1.5 rounded-md"
        style={{ height: 30 }}
      >
        {/* Icon — click to cycle when editing */}
        <button
          onClick={isEditing ? cycleIcon : undefined}
          className={isEditing ? 'flex-shrink-0 cursor-pointer hover:scale-110 transition-transform' : 'flex-shrink-0 cursor-default'}
          tabIndex={-1}
        >
          <span className="text-sm leading-none">{isEditing ? ICONS[editIconIdx] : habit.icon}</span>
        </button>

        {/* Name — inline input when editing */}
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
              if (e.key === 'Escape') handleCancel();
            }}
            onBlur={handleSave}
            className="flex-1 text-xs bg-transparent outline-none border-b py-0 px-0"
            style={{
              color: habit.isPriority ? 'rgb(251,191,36)' : 'rgb(209,213,219)',
              borderColor: 'rgba(99,102,241,0.5)',
              caretColor: '#818cf8',
            }}
            autoFocus
          />
        ) : (
          <span
            className="flex-1 text-xs truncate leading-none"
            style={{ color: habit.isPriority ? 'rgb(251,191,36)' : 'rgb(209,213,219)' }}
          >
            {habit.name}
          </span>
        )}

        {/* Controls — fade in on hover, or show save/cancel while editing */}
        <div className={`flex items-center gap-1 flex-shrink-0 transition-opacity duration-100 ${isEditing ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
          {isEditing ? (
            <button
              onMouseDown={(e) => { e.preventDefault(); handleCancel(); }}
              className="p-1 rounded text-gray-500 hover:text-gray-300"
            >
              <IconX />
            </button>
          ) : (
            <>
              <button
                onClick={() => { setIsEditing(true); }}
                className="p-1 rounded text-gray-500 hover:text-indigo-400 transition-colors"
                title="Edit"
              >
                <IconPencil />
              </button>
              <button
                onClick={() => onToggleActive(habit.id)}
                className={`p-1 rounded transition-colors ${habit.active ? 'text-gray-500 hover:text-green-400' : 'text-green-500 hover:text-green-400'}`}
                title={habit.active ? 'Disable' : 'Enable'}
              >
                <IconPower />
              </button>
              <button
                onClick={() => setPendingDelete(true)}
                className="p-1 rounded text-gray-500 hover:text-red-400 transition-colors"
                title="Delete"
              >
                <IconTrash />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Inline delete confirm strip — no overlay */}
      <AnimatePresence>
        {pendingDelete && (
          <motion.div
            {...ANIM_ITEM}
            className="flex items-center justify-between px-2 py-1 rounded-md mx-1 mb-0.5"
            style={{ backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}
          >
            <span className="text-[10px]" style={{ color: 'rgba(239,68,68,0.8)' }}>Remove "{habit.name}"?</span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onDelete(habit.id)}
                className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium"
                style={{ backgroundColor: 'rgba(239,68,68,0.2)', color: 'rgb(239,68,68)' }}
              >
                <IconCheck /> Yes
              </button>
              <button
                onClick={() => setPendingDelete(false)}
                className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                style={{ color: 'rgb(107,114,128)' }}
              >
                No
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const HabitManager: React.FC = () => {
  const { habits, addHabit, updateHabit, deleteHabit, toggleHabitActive } = useHabitStore();
  const [addingNew, setAddingNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIconIdx, setNewIconIdx] = useState(0);

  const handleAdd = () => {
    if (newName.trim()) {
      addHabit({ name: newName.trim(), icon: ICONS[newIconIdx], category: 'custom', isPriority: false, active: true });
    }
    setNewName('');
    setNewIconIdx(0);
    setAddingNew(false);
  };

  const activeHabits = habits.filter(h => h.active);
  const inactiveHabits = habits.filter(h => !h.active);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between pb-1.5 mb-1" style={{ borderBottom: '1px solid rgba(55,65,81,0.3)' }}>
        <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'rgb(75,85,99)' }}>
          Habits · {activeHabits.length}
        </span>
        <button
          onClick={() => { setAddingNew(v => !v); }}
          className="flex items-center gap-1 text-[10px] font-medium transition-colors"
          style={{ color: addingNew ? 'rgb(107,114,128)' : '#818cf8' }}
        >
          {addingNew ? <><IconX /> Cancel</> : '+ Add'}
        </button>
      </div>

      {/* Add row — slides in */}
      <AnimatePresence initial={false}>
        {addingNew && (
          <motion.div
            key="add-row"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-2 px-1.5 mb-2" style={{ height: 30 }}>
              {/* Icon cycle button */}
              <button
                type="button"
                onClick={() => setNewIconIdx(i => (i + 1) % ICONS.length)}
                className="text-sm flex-shrink-0 hover:scale-110 transition-transform"
                title="Cycle icon"
              >
                {ICONS[newIconIdx]}
              </button>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAdd();
                  if (e.key === 'Escape') { setAddingNew(false); setNewName(''); }
                }}
                placeholder="Habit name…"
                className="flex-1 text-xs bg-transparent outline-none border-b"
                style={{
                  color: 'rgb(209,213,219)',
                  borderColor: 'rgba(99,102,241,0.45)',
                  caretColor: '#818cf8',
                }}
                autoFocus
              />
              <button
                onClick={handleAdd}
                className="p-1 rounded text-indigo-400 hover:text-indigo-300 flex-shrink-0"
              >
                <IconCheck />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active habits */}
      <AnimatePresence initial={false} mode="popLayout">
        {activeHabits.map((habit, index) => (
          <HabitItem
            key={habit.id}
            habit={habit}
            index={index}
            onEdit={updateHabit}
            onDelete={deleteHabit}
            onToggleActive={toggleHabitActive}
          />
        ))}
      </AnimatePresence>

      {/* Disabled section */}
      <AnimatePresence initial={false}>
        {inactiveHabits.length > 0 && (
          <motion.div key="disabled-section" {...ANIM_ITEM}>
            <div className="pt-2 mt-1" style={{ borderTop: '1px solid rgba(55,65,81,0.25)' }}>
              <span className="text-[9px] uppercase tracking-wider" style={{ color: 'rgb(55,65,81)' }}>
                Paused · {inactiveHabits.length}
              </span>
            </div>
            <AnimatePresence initial={false} mode="popLayout">
              {inactiveHabits.map((habit, index) => (
                <HabitItem
                  key={habit.id}
                  habit={habit}
                  index={activeHabits.length + index}
                  onEdit={updateHabit}
                  onDelete={deleteHabit}
                  onToggleActive={toggleHabitActive}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
