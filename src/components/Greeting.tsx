import React, { useState } from 'react';
import { useProfileStore } from '../store/useProfileStore';

export const Greeting: React.FC = () => {
  const { name, setName } = useProfileStore();
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const startEdit = () => {
    setInputValue(name);
    setIsEditing(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (trimmed) setName(trimmed);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') setIsEditing(false);
  };

  // Edit mode — minimal inline input, no button chrome
  if (isEditing || !name) {
    return (
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleSubmit}
          placeholder="Your name"
          autoFocus
          className="text-xs bg-transparent outline-none"
          style={{
            color: 'rgba(148,163,184,0.7)',
            borderBottom: '1px solid rgba(55,65,81,0.5)',
            paddingBottom: '1px',
            width: '120px',
            letterSpacing: '0.01em',
          }}
        />
      </form>
    );
  }

  // Display mode — quiet, hover to reveal edit affordance
  return (
    <button
      onClick={startEdit}
      className="flex items-baseline gap-1"
      style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
      title="Click to edit name"
    >
      <span
        style={{
          fontSize: '11px',
          fontStyle: 'italic',
          color: 'rgba(100,116,139,0.55)',
          letterSpacing: '0.02em',
          userSelect: 'none',
        }}
      >
        Sir,
      </span>
      <span
        className="transition-colors"
        style={{
          fontSize: '11px',
          fontWeight: 500,
          color: 'rgba(148,163,184,0.7)',
          letterSpacing: '0.01em',
        }}
        onMouseEnter={e => (e.currentTarget.style.color = 'rgba(203,213,225,0.9)')}
        onMouseLeave={e => (e.currentTarget.style.color = 'rgba(148,163,184,0.7)')}
      >
        {name}
      </span>
    </button>
  );
};

export default Greeting;
