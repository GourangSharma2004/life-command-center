import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';

const CATEGORIES: { label: string; emoji: string; items: string[] }[] = [
  {
    label: 'Health & Fitness',
    emoji: '💪',
    items: [
      '💪','🏃','🚴','🏊','🤸','🧘','🏋️','⛹️','🤾','🚵','🏇','🤺','🥊','🥋','🧗',
      '🏄','🤽','🚣','🧜','🏂','⛷️','🤼','🏌️','🤿','🧖','🛀','🚶','🧍','🧎','🏃',
    ],
  },
  {
    label: 'Mind & Focus',
    emoji: '🧠',
    items: [
      '🧠','🎯','📚','📖','✍️','📝','💡','🔬','🔭','📐','📏','🖊️','🖋️','📓','📔',
      '📒','📃','📄','📑','🗒️','📊','📈','📉','🗂️','📋','🗃️','🗄️','🗑️','📌','📍',
    ],
  },
  {
    label: 'Lifestyle',
    emoji: '🌿',
    items: [
      '🌿','🌱','☀️','🌙','⭐','🌊','🔥','❄️','🌈','🌸','🌺','🌻','🍀','🍃','🌾',
      '🌵','🎋','🎍','🎄','🌲','🌳','🌴','🌷','🌹','🥀','💐','🍁','🍂','🍃','🪴',
    ],
  },
  {
    label: 'Food & Drink',
    emoji: '🥗',
    items: [
      '🥗','🍎','🍊','🍋','🍇','🍓','🫐','🍈','🍉','🍑','🥭','🍍','🥝','🍅','🥑',
      '🥦','🥕','🧄','🧅','🥔','🌽','🫑','🥒','🫒','🍄','🥜','🫘','💧','🫖','☕',
    ],
  },
  {
    label: 'Discipline',
    emoji: '🛡️',
    items: [
      '🛡️','📵','🔕','⏰','⏱️','⏲️','🕐','🗓️','📅','📆','✅','☑️','🔒','🔑','🗝️',
      '⚙️','🔧','🔨','🪛','🔩','🪤','🧲','💎','🏆','🥇','🎖️','🏅','🎗️','🎫','🎟️',
    ],
  },
  {
    label: 'Creativity',
    emoji: '🎨',
    items: [
      '🎨','🎭','🎬','🎤','🎵','🎶','🎸','🎹','🎺','🎻','🥁','🪘','🪗','🎷','🪕',
      '🖌️','✏️','🖍️','📷','📸','🎥','🎞️','📽️','🎮','🕹️','🧩','🎲','🎴','🃏','🀄',
    ],
  },
  {
    label: 'Social & Growth',
    emoji: '🤝',
    items: [
      '🤝','💬','📣','📢','🗣️','👥','🧑‍🤝‍🧑','❤️','💛','💚','💙','💜','🖤','🤍','🤎',
      '💪','🙏','👏','🤲','✊','👊','🤜','🤛','🙌','👐','🤗','💁','🧑‍💼','👨‍💻','🌐',
    ],
  },
  {
    label: 'Sleep & Rest',
    emoji: '🛏️',
    items: [
      '🛏️','🌙','💤','😴','🌛','🌜','🌚','🌃','🌌','🌉','🌁','⭐','🌟','✨','💫',
      '🛋️','🛀','🧸','📴','🔇','🪞','🪟','🚿','🧴','🧼','🪥','🌡️','💊','🩺','🩹',
    ],
  },
  {
    label: 'Symbols',
    emoji: '⚡',
    items: [
      '⚡','🔥','💥','❄️','🌊','🌀','🎯','💯','🆕','🆙','🔝','🔛','🔜','🔚','✅',
      '❎','🚫','⛔','🔴','🟠','🟡','🟢','🔵','🟣','🟤','⚫','⚪','🔺','🔻','🔷',
    ],
  },
];

// Each emoji mapped to searchable keywords (name + category label)
const EMOJI_KEYWORDS: Record<string, string> = {};
CATEGORIES.forEach(cat => {
  cat.items.forEach(emoji => {
    EMOJI_KEYWORDS[emoji] = (EMOJI_KEYWORDS[emoji] ?? '') + ' ' + cat.label.toLowerCase();
  });
});

// Additional name keywords per emoji
const EXTRA_KEYWORDS: Record<string, string> = {
  '💪': 'muscle workout strong flex arm',
  '🏃': 'run jog sprint exercise',
  '🚴': 'bike cycle cycling ride',
  '🏊': 'swim pool water',
  '🤸': 'gymnastics stretch flexibility',
  '🧘': 'meditate yoga calm peace',
  '🏋️': 'lift weights gym barbell',
  '🥊': 'boxing punch fight',
  '🧠': 'brain think mind intelligence focus',
  '🎯': 'target goal aim focus',
  '📚': 'books study learning read',
  '📖': 'read book open study',
  '✍️': 'write journal pen note',
  '📝': 'note write memo',
  '💡': 'idea light bulb think',
  '🔬': 'science research lab',
  '🌿': 'plant nature green leaf',
  '🌱': 'sprout grow seed plant',
  '☀️': 'sun morning bright day',
  '🌙': 'moon night sleep rest',
  '⭐': 'star shine bright goal',
  '🌊': 'wave ocean water flow',
  '🔥': 'fire hot streak energy',
  '❄️': 'cold ice freeze chill',
  '🍎': 'apple fruit eat healthy food',
  '🥗': 'salad healthy food green eat',
  '🍊': 'orange fruit vitamin',
  '🥦': 'broccoli vegetable healthy green',
  '💧': 'water drink hydrate drops',
  '☕': 'coffee tea hot morning drink',
  '🛡️': 'shield protect defense discipline',
  '📵': 'no phone off digital detox',
  '⏰': 'alarm clock time wake morning',
  '🗓️': 'calendar schedule plan date',
  '✅': 'check done complete tick',
  '🔒': 'lock secure private',
  '🎨': 'art paint creative draw',
  '🎭': 'theater drama act perform',
  '🎬': 'movie film video camera',
  '🎵': 'music note song',
  '🎶': 'music notes melody',
  '🎸': 'guitar music instrument',
  '🎹': 'piano keyboard music',
  '🎮': 'game play controller',
  '🤝': 'handshake meeting social',
  '💬': 'chat talk message social',
  '❤️': 'heart love care',
  '🙏': 'pray thanks grateful',
  '👏': 'clap applaud celebrate',
  '🛏️': 'bed sleep rest night',
  '💤': 'sleep zzz rest nap',
  '😴': 'sleep tired rest',
  '🌚': 'night dark moon',
  '🌃': 'night city stars',
  '🌌': 'galaxy space stars night',
  '💊': 'medicine pill health',
  '⚡': 'lightning bolt energy power fast',
  '💥': 'explosion burst impact energy',
  '💯': 'hundred perfect score',
  '🏆': 'trophy win award champion',
  '🥇': 'gold medal first place win',
  '💎': 'diamond gem precious value',
  '🌸': 'flower blossom spring',
  '🌺': 'flower hibiscus bloom',
  '🌻': 'sunflower sun yellow',
  '🍀': 'clover luck green plant',
  '🌲': 'tree nature forest',
  '🌴': 'palm tree tropical',
  '📷': 'camera photo picture',
  '🖌️': 'brush paint art creative',
  '🧑‍💼': 'work business professional',
  '👨‍💻': 'code developer tech work',
  '🌐': 'web internet global world',
  '🚶': 'walk step move',
  '🛀': 'bath relax clean hygiene',
  '🪥': 'toothbrush teeth hygiene',
  '🌡️': 'temperature health medical',
  '🩺': 'doctor health medical stethoscope',
};

Object.entries(EXTRA_KEYWORDS).forEach(([emoji, kw]) => {
  EMOJI_KEYWORDS[emoji] = (EMOJI_KEYWORDS[emoji] ?? '') + ' ' + kw;
});

// Flat list for search: [{emoji, keywords}]
const SEARCH_INDEX = CATEGORIES.flatMap(cat =>
  cat.items.map(emoji => ({
    emoji,
    keywords: (EMOJI_KEYWORDS[emoji] ?? '') + ' ' + cat.label.toLowerCase(),
  }))
);

interface EmojiPickerProps {
  value: string;
  onChange: (emoji: string) => void;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLButtonElement | null>;
}

export const EmojiPicker: React.FC<EmojiPickerProps> = ({ value, onChange, onClose, anchorRef }) => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(0);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const searchRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const categoryRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Position below the anchor button
  useEffect(() => {
    if (anchorRef.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      const pickerH = 340;
      const pickerW = 300;
      const spaceBelow = window.innerHeight - rect.bottom;
      const top = spaceBelow >= pickerH ? rect.bottom + 6 : rect.top - pickerH - 6;
      const left = Math.min(rect.left, window.innerWidth - pickerW - 8);
      setPos({ top, left });
    }
    searchRef.current?.focus();
  }, [anchorRef]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        anchorRef.current && !anchorRef.current.contains(target) &&
        bodyRef.current && !bodyRef.current.contains(target)
      ) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [anchorRef, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return SEARCH_INDEX
      .filter(({ keywords }) => keywords.includes(q))
      .map(({ emoji }) => emoji);
  }, [query]);

  const scrollToCategory = (idx: number) => {
    setActiveCategory(idx);
    categoryRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return createPortal(
    (<motion.div
      ref={bodyRef}
      initial={{ opacity: 0, scale: 0.95, y: -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -8 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className="fixed z-[9999] flex flex-col rounded-xl overflow-hidden"
      style={{
        width: 300,
        height: 340,
        top: pos.top,
        left: pos.left,
        backgroundColor: 'rgb(13,17,27)',
        border: '1px solid rgba(55,65,81,0.6)',
        boxShadow: '0 16px 48px rgba(0,0,0,0.7)',
      }}
      onMouseDown={e => e.stopPropagation()}
    >
      {/* Search */}
      <div
        className="px-3 py-2 flex items-center gap-2 flex-shrink-0"
        style={{ borderBottom: '1px solid rgba(55,65,81,0.35)' }}
      >
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ color: 'rgb(75,85,99)', flexShrink: 0 }}>
          <circle cx="6.5" cy="6.5" r="4.5" /><line x1="10.5" y1="10.5" x2="14" y2="14" />
        </svg>
        <input
          ref={searchRef}
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search emoji…"
          className="flex-1 text-xs bg-transparent outline-none"
          style={{ color: 'rgb(209,213,219)', caretColor: '#818cf8' }}
          onKeyDown={e => e.key === 'Escape' && onClose()}
        />
        {query && (
          <button onClick={() => setQuery('')} style={{ color: 'rgb(75,85,99)' }}>
            <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="3" y1="3" x2="13" y2="13" /><line x1="13" y1="3" x2="3" y2="13" />
            </svg>
          </button>
        )}
      </div>

      {/* Category tabs */}
      {!query && (
        <div
          className="flex gap-1 px-2 py-1.5 flex-shrink-0 overflow-x-auto"
          style={{ borderBottom: '1px solid rgba(55,65,81,0.3)', scrollbarWidth: 'none' }}
        >
          {CATEGORIES.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => scrollToCategory(idx)}
              className="flex-shrink-0 text-base px-1.5 py-0.5 rounded transition-colors"
              style={{
                backgroundColor: activeCategory === idx ? 'rgba(99,102,241,0.2)' : 'transparent',
                outline: activeCategory === idx ? '1px solid rgba(99,102,241,0.4)' : 'none',
              }}
              title={cat.label}
            >
              {cat.emoji}
            </button>
          ))}
        </div>
      )}

      {/* Emoji grid */}
      <div ref={bodyRef} className="flex-1 overflow-y-auto px-2 py-2" style={{ scrollbarWidth: 'thin' }}>
        {filtered ? (
          <>
            <p className="text-[10px] px-1 pb-1.5" style={{ color: 'rgb(75,85,99)' }}>
              {filtered.length} results
            </p>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(8, 1fr)', gap: 2 }}>
              {filtered.map((emoji, i) => (
                <button
                  key={i}
                  onClick={() => { onChange(emoji); onClose(); }}
                  className="flex items-center justify-center rounded text-lg transition-colors hover:bg-white/10"
                  style={{
                    height: 32,
                    backgroundColor: emoji === value ? 'rgba(99,102,241,0.2)' : 'transparent',
                    outline: emoji === value ? '1px solid rgba(99,102,241,0.5)' : 'none',
                  }}
                >
                  {emoji}
                </button>
              ))}
              {filtered.length === 0 && (
                <div className="col-span-8 py-8 text-center">
                  <p className="text-xs" style={{ color: 'rgb(55,65,81)' }}>No emoji found</p>
                </div>
              )}
            </div>
          </>
        ) : (
          CATEGORIES.map((cat, catIdx) => (
            <div
              key={catIdx}
              ref={el => { categoryRefs.current[catIdx] = el; }}
              className="mb-3"
            >
              <p className="text-[10px] font-semibold uppercase tracking-wider px-1 pb-1.5" style={{ color: 'rgb(75,85,99)' }}>
                {cat.label}
              </p>
              <div className="grid" style={{ gridTemplateColumns: 'repeat(8, 1fr)', gap: 2 }}>
                {cat.items.map((emoji, i) => (
                  <button
                    key={i}
                    onClick={() => { onChange(emoji); onClose(); }}
                    className="flex items-center justify-center rounded text-lg transition-colors hover:bg-white/10"
                    style={{
                      height: 32,
                      backgroundColor: emoji === value ? 'rgba(99,102,241,0.2)' : 'transparent',
                      outline: emoji === value ? '1px solid rgba(99,102,241,0.5)' : 'none',
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>),
    document.body
  );
};
