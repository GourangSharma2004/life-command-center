import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHabitStore, Habit } from '../store/useHabitStore';
import { EmojiPicker } from './EmojiPicker';

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="px-1 pb-2">
    <span
      className="text-[10px] font-semibold uppercase tracking-widest"
      style={{ color: 'rgb(75,85,99)', letterSpacing: '0.1em' }}
    >
      {children}
    </span>
  </div>
);

const Divider = () => (
  <div style={{ height: 1, backgroundColor: 'rgba(55,65,81,0.35)', margin: '16px 0' }} />
);

const IconGrip = () => (
  <svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor" style={{ color: 'rgb(75,85,99)' }}>
    <circle cx="3" cy="3" r="1.2" /><circle cx="7" cy="3" r="1.2" />
    <circle cx="3" cy="7" r="1.2" /><circle cx="7" cy="7" r="1.2" />
    <circle cx="3" cy="11" r="1.2" /><circle cx="7" cy="11" r="1.2" />
  </svg>
);

const IconPencil = () => (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 2l3 3-9 9H2v-3l9-9z" />
  </svg>
);

const IconTrash = () => (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 5 13 5" /><path d="M6 5V3h4v2" /><path d="M5 5l.8 8h4.4l.8-8" />
  </svg>
);

const IconCheck = () => (
  <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="2 8 6 12 14 4" />
  </svg>
);

const IconX = () => (
  <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <line x1="3" y1="3" x2="13" y2="13" /><line x1="13" y1="3" x2="3" y2="13" />
  </svg>
);

const Toggle: React.FC<{ active: boolean; onToggle: () => void }> = ({ active, onToggle }) => (
  <button
    onClick={onToggle}
    className="relative flex-shrink-0 rounded-full transition-colors duration-200 focus:outline-none"
    style={{
      width: 28,
      height: 16,
      backgroundColor: active ? 'rgba(16,185,129,0.8)' : 'rgba(55,65,81,0.8)',
    }}
    title={active ? 'Disable habit' : 'Enable habit'}
  >
    <motion.div
      animate={{ x: active ? 14 : 2 }}
      transition={{ duration: 0.18, ease: 'easeInOut' }}
      className="absolute top-0.5 rounded-full"
      style={{ width: 12, height: 12, backgroundColor: 'white' }}
    />
  </button>
);

interface HabitRowProps {
  habit: Habit;
  onEdit: (id: string, updates: Partial<Habit>) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
  index: number;
}

const HabitRow: React.FC<HabitRowProps> = ({ habit, onEdit, onDelete, onToggleActive }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(habit.name);
  const [editIcon, setEditIcon] = useState(habit.icon);
  const [showPicker, setShowPicker] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const iconBtnRef = useRef<HTMLButtonElement>(null);
  // Prevents onBlur from firing save when user clicks the emoji button
  const pickingEmoji = useRef(false);

  useEffect(() => { setEditName(habit.name); }, [habit.name]);
  useEffect(() => { setEditIcon(habit.icon); }, [habit.icon]);

  const handleSave = () => {
    const name = editName.trim();
    if (name) onEdit(habit.id, { name, icon: editIcon });
    setIsEditing(false);
    setShowPicker(false);
  };

  const handleEmojiSelect = (emoji: string) => {
    setEditIcon(emoji);
    setShowPicker(false);
    // Save immediately with new emoji, keeping current name
    const name = editName.trim();
    if (name) onEdit(habit.id, { name, icon: emoji });
    setIsEditing(false);
    pickingEmoji.current = false;
  };

  const handleCancel = () => {
    setEditName(habit.name);
    setEditIcon(habit.icon);
    setIsEditing(false);
    setShowPicker(false);
  };

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      transition={{ duration: 0.15, ease: 'easeInOut' }}
    >
      {/* Main row */}
      <div
        className="group flex items-center gap-3 px-3 py-0 rounded-lg transition-colors"
        style={{
          height: 44,
          backgroundColor: 'rgba(255,255,255,0.03)',
          opacity: habit.active ? 1 : 0.5,
        }}
      >
        {/* Grip */}
        <div className="flex-shrink-0 cursor-grab active:cursor-grabbing opacity-30 hover:opacity-60 transition-opacity">
          <IconGrip />
        </div>

        {/* Icon — always clickable to change emoji */}
        <div className="relative flex-shrink-0">
          <button
            ref={iconBtnRef}
            type="button"
            onMouseDown={() => { pickingEmoji.current = true; }}
            onClick={(e) => { e.preventDefault(); setIsEditing(true); setShowPicker(v => !v); }}
            className="w-7 h-7 rounded-md flex items-center justify-center text-sm transition-colors cursor-pointer hover:scale-110"
            style={{ backgroundColor: isEditing ? 'rgba(99,102,241,0.15)' : 'rgba(55,65,81,0.3)' }}
            tabIndex={-1}
            title="Change emoji"
          >
            {isEditing ? editIcon : habit.icon}
          </button>
          <AnimatePresence>
            {showPicker && (
              <EmojiPicker
                value={editIcon}
                anchorRef={iconBtnRef}
                onChange={handleEmojiSelect}
                onClose={() => { setShowPicker(false); pickingEmoji.current = false; }}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Name */}
        <div className="flex-1 min-w-0">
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
              onBlur={() => { if (!pickingEmoji.current) handleSave(); }}
              className="w-full text-sm bg-transparent outline-none border-b"
              style={{
                color: 'rgb(229,231,235)',
                borderColor: 'rgba(99,102,241,0.6)',
                caretColor: '#818cf8',
                paddingBottom: 2,
              }}
              autoFocus
            />
          ) : (
            <span
              className="text-sm truncate block"
              style={{ color: habit.active ? 'rgb(229,231,235)' : 'rgb(107,114,128)' }}
            >
              {habit.name}
            </span>
          )}
        </div>

        {/* Right side: toggle + actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <Toggle active={habit.active} onToggle={() => onToggleActive(habit.id)} />

          <div className={`flex items-center gap-0.5 transition-opacity duration-150 ${isEditing ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
            {isEditing ? (
              <button
                onMouseDown={(e) => { e.preventDefault(); handleCancel(); }}
                className="p-1.5 rounded transition-colors"
                style={{ color: 'rgb(107,114,128)' }}
              >
                <IconX />
              </button>
            ) : (
              <>
                <button
                  onClick={() => onEdit(habit.id, { isPriority: !habit.isPriority })}
                  className="p-1.5 rounded transition-colors hover:bg-white/5"
                  style={{ color: habit.isPriority ? 'rgb(251,191,36)' : 'rgb(107,114,128)' }}
                  title={habit.isPriority ? 'Remove priority (2× weight)' : 'Mark as priority (2× weight)'}
                >
                  ★
                </button>
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-1.5 rounded transition-colors hover:bg-white/5"
                  style={{ color: 'rgb(107,114,128)' }}
                  title="Rename"
                >
                  <IconPencil />
                </button>
                <button
                  onClick={() => setPendingDelete(true)}
                  className="p-1.5 rounded transition-colors hover:bg-red-500/10"
                  style={{ color: 'rgb(107,114,128)' }}
                  title="Delete"
                >
                  <IconTrash />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Delete confirmation — inline, beneath the row */}
      <AnimatePresence>
        {pendingDelete && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.16, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div
              className="flex items-center justify-between mx-3 mb-1 px-3 py-2 rounded-md"
              style={{
                backgroundColor: 'rgba(239,68,68,0.06)',
                border: '1px solid rgba(239,68,68,0.18)',
              }}
            >
              <span className="text-xs" style={{ color: 'rgba(252,165,165,0.85)' }}>
                Remove <span style={{ color: 'rgb(252,165,165)' }}>"{habit.name}"</span> permanently?
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onDelete(habit.id)}
                  className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors"
                  style={{ backgroundColor: 'rgba(239,68,68,0.18)', color: 'rgb(252,165,165)' }}
                >
                  <IconCheck /> Remove
                </button>
                <button
                  onClick={() => setPendingDelete(false)}
                  className="px-2 py-1 rounded text-xs transition-colors hover:bg-white/5"
                  style={{ color: 'rgb(107,114,128)' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

interface HabitManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HabitManagerModal: React.FC<HabitManagerModalProps> = ({ isOpen, onClose }) => {
  const { habits, addHabit, updateHabit, deleteHabit, toggleHabitActive } = useHabitStore();
  const [addingNew, setAddingNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState('💪');
  const [showAddPicker, setShowAddPicker] = useState(false);
  const addIconBtnRef = useRef<HTMLButtonElement>(null);

  const handleAdd = () => {
    if (newName.trim()) {
      addHabit({ name: newName.trim(), icon: newIcon, category: 'custom', isPriority: false, active: true });
      setNewName('');
      setNewIcon('💪');
      setAddingNew(false);
      setShowAddPicker(false);
    }
  };

  const activeHabits = habits.filter(h => h.active);
  const inactiveHabits = habits.filter(h => !h.active);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40"
            style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
            onClick={onClose}
          />

          {/* Drawer — slides in from right, full height */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
            className="fixed top-0 right-0 z-50 flex flex-col h-full"
            style={{
              width: 420,
              backgroundColor: 'rgb(13,17,27)',
              borderLeft: '1px solid rgba(55,65,81,0.5)',
              boxShadow: '-24px 0 64px rgba(0,0,0,0.5)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-5 py-4"
              style={{ borderBottom: '1px solid rgba(55,65,81,0.4)' }}
            >
              <div>
                <h2 className="text-sm font-semibold" style={{ color: 'rgb(229,231,235)' }}>
                  Habit Configuration
                </h2>
                <p className="text-[11px] mt-0.5" style={{ color: 'rgb(75,85,99)' }}>
                  {habits.length} habits · {activeHabits.length} active
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg transition-colors hover:bg-white/5"
                style={{ color: 'rgb(75,85,99)' }}
              >
                <IconX />
              </button>
            </div>

            {/* Scrollable body */}
            <div
              className="overflow-y-auto px-4 py-4 flex-1 min-h-0"
            >
              {/* Active habits section */}
              <SectionLabel>Active Habits</SectionLabel>

              <div className="space-y-0.5">
                <AnimatePresence initial={false} mode="popLayout">
                  {activeHabits.map((habit, index) => (
                    <HabitRow
                      key={habit.id}
                      habit={habit}
                      index={index}
                      onEdit={updateHabit}
                      onDelete={deleteHabit}
                      onToggleActive={toggleHabitActive}
                    />
                  ))}
                </AnimatePresence>

                {activeHabits.length === 0 && (
                  <div className="py-6 text-center">
                    <p className="text-xs" style={{ color: 'rgb(55,65,81)' }}>No active habits</p>
                  </div>
                )}
              </div>

              {/* Paused section */}
              <AnimatePresence>
                {inactiveHabits.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Divider />
                    <SectionLabel>Paused Habits</SectionLabel>
                    <div className="space-y-0.5">
                      <AnimatePresence initial={false} mode="popLayout">
                        {inactiveHabits.map((habit, index) => (
                          <HabitRow
                            key={habit.id}
                            habit={habit}
                            index={activeHabits.length + index}
                            onEdit={updateHabit}
                            onDelete={deleteHabit}
                            onToggleActive={toggleHabitActive}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer — Add new habit */}
            <div
              className="px-4 py-3"
              style={{ borderTop: '1px solid rgba(55,65,81,0.4)' }}
            >
              <AnimatePresence initial={false}>
                {addingNew ? (
                  <motion.div
                    key="add-form"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.18, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div
                      className="flex items-center gap-3 px-3 py-2 rounded-lg mb-2"
                      style={{
                        backgroundColor: 'rgba(99,102,241,0.06)',
                        border: '1px solid rgba(99,102,241,0.25)',
                        height: 44,
                      }}
                    >
                      <div className="relative flex-shrink-0">
                        <button
                          ref={addIconBtnRef}
                          type="button"
                          onClick={() => setShowAddPicker(v => !v)}
                          className="w-7 h-7 rounded-md flex items-center justify-center text-sm hover:scale-110 transition-transform"
                          style={{ backgroundColor: 'rgba(99,102,241,0.15)' }}
                          title="Pick emoji"
                        >
                          {newIcon}
                        </button>
                        <AnimatePresence>
                          {showAddPicker && (
                            <EmojiPicker
                              value={newIcon}
                              anchorRef={addIconBtnRef}
                              onChange={(emoji) => { setNewIcon(emoji); setShowAddPicker(false); }}
                              onClose={() => setShowAddPicker(false)}
                            />
                          )}
                        </AnimatePresence>
                      </div>
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAdd();
                          if (e.key === 'Escape') { setAddingNew(false); setNewName(''); }
                        }}
                        placeholder="Habit name…"
                        className="flex-1 text-sm bg-transparent outline-none"
                        style={{ color: 'rgb(229,231,235)', caretColor: '#818cf8' }}
                        autoFocus
                      />
                      <div className="flex items-center gap-1">
                        <button
                          onClick={handleAdd}
                          className="p-1.5 rounded-md transition-colors hover:bg-indigo-500/20"
                          style={{ color: '#818cf8' }}
                        >
                          <IconCheck />
                        </button>
                        <button
                          onClick={() => { setAddingNew(false); setNewName(''); }}
                          className="p-1.5 rounded-md transition-colors hover:bg-white/5"
                          style={{ color: 'rgb(107,114,128)' }}
                        >
                          <IconX />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <button
                onClick={() => setAddingNew(true)}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-colors"
                style={{
                  backgroundColor: addingNew ? 'transparent' : 'rgba(99,102,241,0.08)',
                  border: '1px dashed rgba(99,102,241,0.3)',
                  color: addingNew ? 'transparent' : 'rgb(129,140,248)',
                  pointerEvents: addingNew ? 'none' : 'auto',
                }}
              >
                + Add New Habit
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
