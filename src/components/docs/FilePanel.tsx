import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDocumentationStore } from '../../store/useDocumentationStore';

const FilePanel: React.FC = () => {
  const {
    selectedDomainId,
    selectedFileId,
    addFile,
    updateFile,
    deleteFile,
    selectFile,
    getFilesByDomain,
    getSelectedDomain,
  } = useDocumentationStore();
  
  const [isCreating, setIsCreating] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const createInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCreating) createInputRef.current?.focus();
  }, [isCreating]);

  const files = selectedDomainId ? getFilesByDomain(selectedDomainId) : [];
  const selectedDomain = getSelectedDomain();

  const handleCreateFile = () => {
    if (newFileName.trim() && selectedDomainId) {
      addFile(selectedDomainId, newFileName.trim());
      setNewFileName('');
      setIsCreating(false);
    }
  };

  const handleStartEdit = (file: any) => {
    setEditingId(file.id);
    setEditingName(file.title);
  };

  const handleSaveEdit = () => {
    if (editingId && editingName.trim()) {
      updateFile(editingId, { title: editingName.trim() });
      setEditingId(null);
      setEditingName('');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  const handleDeleteFile = (id: string) => {
    if (window.confirm('Delete this file?')) {
      deleteFile(id);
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

  if (!selectedDomain) {
    return (
      <div className="h-full flex flex-col" style={{ backgroundColor: sidebarBg }}>
        <div className="flex items-center px-4 pt-5 pb-2">
          <span className="text-[13px] font-bold uppercase tracking-[0.1em]" style={{ color: 'rgba(255,255,255,0.92)' }}>
            Files
          </span>
        </div>
        <div className="flex-1 flex items-start justify-center pt-8">
          <span className="text-[13px] font-medium" style={{ color: 'rgba(255,255,255,0.55)' }}>Select a domain</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col" style={{ backgroundColor: sidebarBg }}>
      {/* Section label + add */}
      <div className="flex items-center justify-between px-4 pt-5 pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[13px] font-bold uppercase tracking-[0.1em]" style={{ color: 'rgba(255,255,255,0.92)' }}>
            Files
          </span>
          <span className="text-[11px] truncate" style={{ color: 'rgba(34,211,238,0.8)' }}>
            {selectedDomain.name}
          </span>
        </div>
        <button
          onClick={() => { setIsCreating(true); setEditingId(null); }}
          className="w-5 h-5 flex items-center justify-center rounded opacity-70 hover:opacity-100 transition-opacity flex-shrink-0"
          style={{ color: 'rgba(255,255,255,0.92)' }}
          title="New file"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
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
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              placeholder="File name"
              style={inputStyle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateFile();
                if (e.key === 'Escape') { setIsCreating(false); setNewFileName(''); }
              }}
              onBlur={() => { if (!newFileName.trim()) setIsCreating(false); else handleCreateFile(); }}
            />
          </motion.div>
        )}

        {/* Empty state */}
        {files.length === 0 && !isCreating && (
          <div className="pt-6 text-center">
            <span className="text-[11px]" style={{ color: 'rgba(148,163,184,0.6)' }}>No files</span>
          </div>
        )}

        {/* File rows */}
        {files.map((file) => (
          <motion.div
            key={file.id}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            className="group"
          >
            {editingId === file.id ? (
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
                className="flex items-start gap-2 px-3 py-2 rounded-md cursor-pointer select-none"
                style={{
                  backgroundColor: selectedFileId === file.id
                    ? 'rgba(34,211,238,0.08)'
                    : 'transparent',
                }}
                onClick={() => selectFile(file.id)}
              >
                {/* Doc icon with pin indicator */}
                <div className="relative flex-shrink-0 mt-0.5">
                  <svg
                    width="11" height="13" viewBox="0 0 11 13" fill="none"
                    style={{ color: selectedFileId === file.id ? 'rgba(34,211,238,0.7)' : 'rgba(100,116,139,0.6)' }}
                  >
                    <rect x="0.5" y="0.5" width="10" height="12" rx="1.5" stroke="currentColor"/>
                    <line x1="3" y1="4" x2="8" y2="4" stroke="currentColor" strokeLinecap="round"/>
                    <line x1="3" y1="6.5" x2="8" y2="6.5" stroke="currentColor" strokeLinecap="round"/>
                    <line x1="3" y1="9" x2="6" y2="9" stroke="currentColor" strokeLinecap="round"/>
                  </svg>
                  {file.isPinned && (
                    <svg
                      width="8" height="8" viewBox="0 0 8 8" fill="rgb(251,191,36)"
                      className="absolute -top-1 -right-1"
                    >
                      <path d="M4 0l1 2h3l-2.5 2L6 8l-2-1.5L2 8l0.5-3L0 2h3z"/>
                    </svg>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div
                    className="text-[13px] truncate leading-snug"
                    style={{
                      color: selectedFileId === file.id ? 'rgb(209,213,219)' : 'rgba(148,163,184,0.75)',
                      fontWeight: selectedFileId === file.id ? 500 : 400,
                    }}
                  >
                    {file.title}
                  </div>
                  {/* Tags */}
                  {file.tags && file.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {file.tags.slice(0, 3).map(tag => (
                        <span
                          key={tag}
                          className="inline-block px-1 py-0.5 rounded text-[9px]"
                          style={{
                            backgroundColor: 'rgba(34,211,238,0.1)',
                            color: 'rgba(34,211,238,0.8)',
                            border: '1px solid rgba(34,211,238,0.15)',
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                      {file.tags.length > 3 && (
                        <span
                          className="inline-block px-1 py-0.5 rounded text-[9px]"
                          style={{
                            backgroundColor: 'rgba(55,65,81,0.3)',
                            color: 'rgba(148,163,184,0.6)',
                          }}
                        >
                          +{file.tags.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="text-[10px] mt-0.5 tabular-nums" style={{ color: 'rgba(100,116,139,0.7)' }}>
                    {new Date(file.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                </div>
                {/* Ghost actions */}
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-0.5">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleStartEdit(file); }}
                    className="w-4 h-4 flex items-center justify-center rounded"
                    style={{ color: 'rgba(148,163,184,0.6)' }}
                    title="Rename"
                  >
                    <svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M8.5 1.5L10.5 3.5L4 10H2V8L8.5 1.5Z"/>
                    </svg>
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteFile(file.id); }}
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

export default FilePanel;
