import React, { useState } from 'react';
import { useProfileStore } from '../store/useProfileStore';
import { useHabitStore } from '../store/useHabitStore';

const PRESET_HABITS = [
  { icon: '💪', name: 'Morning Workout',   category: 'health',       isPriority: true  },
  { icon: '🧘', name: 'Meditate',          category: 'mindfulness',  isPriority: true  },
  { icon: '📖', name: 'Read 30 mins',      category: 'growth',       isPriority: false },
  { icon: '✍️', name: 'Journal Entry',     category: 'reflection',   isPriority: false },
  { icon: '🎯', name: 'Deep Work Block',   category: 'productivity', isPriority: true  },
  { icon: '💧', name: 'Drink 2L Water',    category: 'health',       isPriority: false },
  { icon: '🌙', name: 'Sleep by 11pm',     category: 'health',       isPriority: true  },
  { icon: '📵', name: 'No Social Media',   category: 'discipline',   isPriority: false },
  { icon: '🏃', name: 'Evening Walk',      category: 'health',       isPriority: false },
  { icon: '🍎', name: 'Eat Clean',         category: 'health',       isPriority: false },
];

interface OnboardingProps {
  onComplete: () => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState<'name' | 'habits'>('name');
  const [nameInput, setNameInput] = useState('');
  const [selected, setSelected] = useState<Set<number>>(new Set([0, 1, 2]));
  const { setName } = useProfileStore();
  const { addHabit } = useHabitStore();

  const handleNameNext = () => {
    if (!nameInput.trim()) return;
    setName(nameInput.trim());
    setStep('habits');
  };

  const toggleHabit = (i: number) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const handleFinish = () => {
    selected.forEach(i => {
      addHabit({ ...PRESET_HABITS[i], active: true });
    });
    onComplete();
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(5,11,24,0.97)',
      backdropFilter: 'blur(8px)',
    }}>
      {step === 'name' ? (
        <div style={{ width: 420, textAlign: 'center' }}>
          {/* Logo dot */}
          <div style={{
            width: 10, height: 10, borderRadius: '50%',
            background: 'rgb(34,211,238)',
            boxShadow: '0 0 20px rgba(34,211,238,0.7), 0 0 40px rgba(34,211,238,0.3)',
            margin: '0 auto 28px',
          }} />

          <h1 style={{
            fontSize: '28px', fontWeight: 800, letterSpacing: '-0.02em',
            color: 'rgba(255,255,255,0.96)', marginBottom: 8,
          }}>
            Life Command Center
          </h1>
          <p style={{
            fontSize: '15px', color: 'rgba(255,255,255,0.5)',
            marginBottom: 40, lineHeight: 1.6,
          }}>
            Your personal system for focus, habits, and momentum.
          </p>

          <div style={{ marginBottom: 12, textAlign: 'left' }}>
            <label style={{
              fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em',
              textTransform: 'uppercase', color: 'rgba(34,211,238,0.8)',
              display: 'block', marginBottom: 8,
            }}>
              What should we call you?
            </label>
            <input
              autoFocus
              value={nameInput}
              onChange={e => setNameInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleNameNext()}
              placeholder="Your name"
              style={{
                width: '100%', padding: '12px 16px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(34,211,238,0.25)',
                borderRadius: 10, color: 'rgba(255,255,255,0.9)',
                fontSize: '16px', outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor = 'rgba(34,211,238,0.6)'}
              onBlur={e => e.target.style.borderColor = 'rgba(34,211,238,0.25)'}
            />
          </div>

          <button
            onClick={handleNameNext}
            disabled={!nameInput.trim()}
            style={{
              width: '100%', padding: '13px 0', marginTop: 8,
              background: nameInput.trim()
                ? 'linear-gradient(135deg, rgba(34,211,238,0.2), rgba(167,139,250,0.15))'
                : 'rgba(255,255,255,0.04)',
              border: nameInput.trim()
                ? '1px solid rgba(34,211,238,0.35)'
                : '1px solid rgba(255,255,255,0.08)',
              borderRadius: 10, color: nameInput.trim() ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.3)',
              fontSize: '15px', fontWeight: 700, letterSpacing: '0.04em',
              cursor: nameInput.trim() ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s',
            }}
          >
            Continue →
          </button>
        </div>
      ) : (
        <div style={{ width: 520 }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <h2 style={{
              fontSize: '22px', fontWeight: 800, color: 'rgba(255,255,255,0.96)',
              letterSpacing: '-0.02em', marginBottom: 8,
            }}>
              Pick your daily habits
            </h2>
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.45)' }}>
              Select the ones you want to track. You can add more later.
            </p>
          </div>

          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 28,
          }}>
            {PRESET_HABITS.map((h, i) => {
              const isSelected = selected.has(i);
              return (
                <button
                  key={i}
                  onClick={() => toggleHabit(i)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '11px 14px', borderRadius: 10, cursor: 'pointer',
                    background: isSelected
                      ? 'linear-gradient(135deg, rgba(34,211,238,0.12), rgba(167,139,250,0.08))'
                      : 'rgba(255,255,255,0.03)',
                    border: isSelected
                      ? '1px solid rgba(34,211,238,0.3)'
                      : '1px solid rgba(255,255,255,0.07)',
                    transition: 'all 0.15s',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ fontSize: '20px', lineHeight: 1 }}>{h.icon}</span>
                  <div>
                    <div style={{
                      fontSize: '13px', fontWeight: 600,
                      color: isSelected ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.65)',
                    }}>
                      {h.name}
                    </div>
                    {h.isPriority && (
                      <div style={{
                        fontSize: '9px', fontWeight: 700, letterSpacing: '0.1em',
                        textTransform: 'uppercase', color: 'rgba(34,211,238,0.7)',
                        marginTop: 1,
                      }}>
                        Priority
                      </div>
                    )}
                  </div>
                  {isSelected && (
                    <div style={{
                      marginLeft: 'auto', width: 16, height: 16,
                      borderRadius: '50%', background: 'rgba(34,211,238,0.8)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '9px', color: '#050B18', fontWeight: 800, flexShrink: 0,
                    }}>
                      ✓
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={() => { setSelected(new Set()); handleFinish(); }}
              style={{
                flex: 1, padding: '12px 0',
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 10, color: 'rgba(255,255,255,0.4)',
                fontSize: '14px', fontWeight: 600, cursor: 'pointer',
              }}
            >
              Skip for now
            </button>
            <button
              onClick={handleFinish}
              style={{
                flex: 2, padding: '12px 0',
                background: 'linear-gradient(135deg, rgba(34,211,238,0.2), rgba(167,139,250,0.15))',
                border: '1px solid rgba(34,211,238,0.35)',
                borderRadius: 10, color: 'rgba(255,255,255,0.95)',
                fontSize: '14px', fontWeight: 700, letterSpacing: '0.04em',
                cursor: 'pointer',
              }}
            >
              Start ({selected.size} habit{selected.size !== 1 ? 's' : ''})
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Onboarding;
