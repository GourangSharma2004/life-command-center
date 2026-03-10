import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDocumentationStore } from '../../store/useDocumentationStore';

const DomainPanel: React.FC = () => {
  const {
    domains,
    selectedDomainId,
    addDomain,
    updateDomain,
    deleteDomain,
    selectDomain,
  } = useDocumentationStore();

  const [isCreating, setIsCreating] = useState(false);
  const [newDomainName, setNewDomainName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const createInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCreating) createInputRef.current?.focus();
  }, [isCreating]);

  const handleCreateDomain = () => {
    if (newDomainName.trim()) {
      addDomain(newDomainName.trim());
      setNewDomainName('');
      setIsCreating(false);
    }
  };

  const handleStartEdit = (domain: any) => {
    setEditingId(domain.id);
    setEditingName(domain.name);
  };

  const handleSaveEdit = () => {
    if (editingId && editingName.trim()) {
      updateDomain(editingId, editingName.trim());
      setEditingId(null);
      setEditingName('');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  const handleDeleteDomain = (id: string) => {
    if (window.confirm('Delete this domain and all its files?')) {
      deleteDomain(id);
    }
  };

  const sidebarBg = 'rgb(11, 15, 22)';
  const inputStyle: React.CSSProperties = {
    backgroundColor: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(55,65,81,0.5)',
    color: 'rgb(209,213,219)',
    outline: 'none',
    width: '100%',
    borderRadius: '6px',
    padding: '5px 8px',
    fontSize: '12px',
  };

  return (
    <div className="h-full flex flex-col" style={{ backgroundColor: sidebarBg }}>
      {/* Section label + add button */}
      <div
        className="flex items-center justify-between px-4 pt-5 pb-2"
      >
        <span
          className="text-[10px] font-semibold uppercase tracking-[0.14em]"
          style={{ color: 'rgba(255,255,255,0.92)', fontSize: '13px' }}
        >
          Domains
        </span>
        <button
          onClick={() => { setIsCreating(true); setEditingId(null); }}
          className="w-5 h-5 flex items-center justify-center rounded opacity-70 hover:opacity-100 transition-opacity"
          style={{ color: 'rgba(255,255,255,0.92)' }}
          title="New domain"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
            <path d="M5 0v10M0 5h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-2 pb-4">

        {/* Inline create input */}
        {isCreating && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-1 px-1"
          >
            <input
              ref={createInputRef}
              type="text"
              value={newDomainName}
              onChange={(e) => setNewDomainName(e.target.value)}
              placeholder="Domain name"
              style={inputStyle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateDomain();
                if (e.key === 'Escape') { setIsCreating(false); setNewDomainName(''); }
              }}
              onBlur={() => { if (!newDomainName.trim()) { setIsCreating(false); } }}
            />
          </motion.div>
        )}

        {/* Empty state */}
        {domains.length === 0 && !isCreating && (
          <div className="pt-6 text-center">
            <span className="text-[13px] font-medium" style={{ color: 'rgba(255,255,255,0.55)' }}>
              No domains
            </span>
          </div>
        )}

        {/* Domain rows */}
        {domains.map((domain) => (
          <motion.div
            key={domain.id}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            className="group relative"
          >
            {editingId === domain.id ? (
              <div className="px-1 py-0.5">
                <input
                  type="text"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  style={inputStyle}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveEdit();
                    if (e.key === 'Escape') handleCancelEdit();
                  }}
                  onBlur={handleSaveEdit}
                />
              </div>
            ) : (
              <div
                className="flex items-center gap-2 px-3 py-2 rounded-md cursor-pointer select-none"
                style={{
                  backgroundColor: selectedDomainId === domain.id
                    ? 'rgba(34,211,238,0.08)'
                    : 'transparent',
                }}
                onClick={() => selectDomain(domain.id)}
              >
                {/* Active indicator */}
                <div
                  className="w-1 h-1 rounded-full flex-shrink-0"
                  style={{
                    backgroundColor: selectedDomainId === domain.id
                      ? 'rgb(34,211,238)'
                      : 'rgba(55,65,81,0)',
                  }}
                />
                <span
                  className="text-[13px] truncate flex-1"
                  style={{
                    color: selectedDomainId === domain.id
                      ? 'rgb(209,213,219)'
                      : 'rgba(148,163,184,0.75)',
                    fontWeight: selectedDomainId === domain.id ? 500 : 400,
                  }}
                >
                  {domain.name}
                </span>
                {/* Ghost actions — visible on hover */}
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleStartEdit(domain); }}
                    className="w-4 h-4 flex items-center justify-center rounded"
                    style={{ color: 'rgba(148,163,184,0.6)' }}
                    title="Rename"
                  >
                    <svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M8.5 1.5L10.5 3.5L4 10H2V8L8.5 1.5Z"/>
                    </svg>
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteDomain(domain.id); }}
                    className="w-4 h-4 flex items-center justify-center rounded"
                    style={{ color: 'rgba(148,163,184,0.5)' }}
                    title="Delete"
                  >
                    <svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M2 2l8 8M10 2l-8 8"/>
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default DomainPanel;
