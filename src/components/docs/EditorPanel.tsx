import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useDocumentationStore } from '../../store/useDocumentationStore';

const Sep = () => (
  <div className="w-px h-4 mx-0.5 flex-shrink-0" style={{ backgroundColor: 'rgba(55,65,81,0.6)' }} />
);

const ToolbarBtn: React.FC<{ onMouseDown: (e: React.MouseEvent) => void; title: string; children: React.ReactNode }> = ({
  onMouseDown, title, children,
}) => (
  <button
    onMouseDown={onMouseDown}
    title={title}
    className="w-7 h-7 flex items-center justify-center rounded-md transition-all flex-shrink-0"
    style={{ color: 'rgba(148,163,184,0.6)', backgroundColor: 'transparent' }}
    onMouseEnter={(e) => {
      (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.06)';
      (e.currentTarget as HTMLElement).style.color = 'rgb(209,213,219)';
    }}
    onMouseLeave={(e) => {
      (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
      (e.currentTarget as HTMLElement).style.color = 'rgba(148,163,184,0.6)';
    }}
  >
    {children}
  </button>
);

interface CtxMenu { x: number; y: number; cell: HTMLTableCellElement; }

const EditorPanel: React.FC = () => {
  const { updateFile, updateFileTags, togglePinFile, getSelectedFile } = useDocumentationStore();
  const [tagInput, setTagInput] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [ctxMenu, setCtxMenu] = useState<CtxMenu | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedFile = getSelectedFile();
  const selectedFileRef = useRef(selectedFile);
  selectedFileRef.current = selectedFile;

  // Load content into editor when file changes
  useEffect(() => {
    if (!editorRef.current) return;
    editorRef.current.innerHTML = selectedFile?.content ?? '';
    setWordCount(editorRef.current.innerText.trim().split(/\s+/).filter(Boolean).length);
    setShowTagInput(false);
    setTagInput('');
  }, [selectedFile?.id]);

  const persistContent = useCallback(() => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    const file = selectedFileRef.current;
    if (file) updateFile(file.id, { content: html });
    setWordCount(editorRef.current.innerText.trim().split(/\s+/).filter(Boolean).length);
  }, [updateFile]);

  const handleInput = () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(persistContent, 400);
  };

  // Close context menu on outside click
  useEffect(() => {
    const close = () => setCtxMenu(null);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  // ── Helpers to find enclosing cell/row/table ──
  const getCell = (node: Node | null): HTMLTableCellElement | null => {
    let el = node as HTMLElement | null;
    while (el && el !== editorRef.current) {
      if (el.tagName === 'TD' || el.tagName === 'TH') return el as HTMLTableCellElement;
      el = el.parentElement;
    }
    return null;
  };

  const getTable = (cell: HTMLTableCellElement): HTMLTableElement | null =>
    cell.closest('table') as HTMLTableElement | null;

  // ── Tab: navigate cells, add row on Tab from last cell ──
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const cell = getCell(sel.getRangeAt(0).startContainer);
    if (!cell) return;
    e.preventDefault();

    const table = getTable(cell);
    if (!table) return;
    const allCells = Array.from(table.querySelectorAll('td, th')) as HTMLTableCellElement[];
    const idx = allCells.indexOf(cell);
    const next = e.shiftKey ? allCells[idx - 1] : allCells[idx + 1];

    if (next) {
      // Move focus to next cell
      next.focus();
      const r = document.createRange();
      r.selectNodeContents(next);
      r.collapse(false);
      sel.removeAllRanges();
      sel.addRange(r);
    } else if (!e.shiftKey) {
      // Last cell — append a new row
      const tbody = table.querySelector('tbody') || table;
      const lastRow = tbody.querySelector('tr:last-child') as HTMLTableRowElement;
      const colCount = lastRow ? lastRow.cells.length : 3;
      const newRow = document.createElement('tr');
      const firstNewCell = document.createElement('td');
      firstNewCell.innerHTML = '<br>';
      newRow.appendChild(firstNewCell);
      for (let i = 1; i < colCount; i++) {
        const td = document.createElement('td');
        td.innerHTML = '<br>';
        newRow.appendChild(td);
      }
      tbody.appendChild(newRow);
      firstNewCell.focus();
      const r = document.createRange();
      r.setStart(firstNewCell, 0);
      r.collapse(true);
      sel.removeAllRanges();
      sel.addRange(r);
      persistContent();
    }
  };

  // ── Right-click context menu on table cells ──
  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    const cell = getCell(e.target as Node);
    if (!cell) return;
    e.preventDefault();
    setCtxMenu({ x: e.clientX, y: e.clientY, cell });
  };

  const tableAction = (action: string) => {
    if (!ctxMenu) return;
    const cell = ctxMenu.cell;
    const table = getTable(cell);
    if (!table) { setCtxMenu(null); return; }

    const row = cell.closest('tr') as HTMLTableRowElement;
    const colIdx = Array.from(row.cells).indexOf(cell as HTMLTableCellElement);
    const rowCount = table.rows.length;
    const colCount = row.cells.length;

    if (action === 'addRowBelow' || action === 'addRowAbove') {
      const newRow = document.createElement('tr');
      for (let i = 0; i < colCount; i++) {
        const td = document.createElement('td');
        td.innerHTML = '<br>';
        newRow.appendChild(td);
      }
      if (action === 'addRowBelow') {
        row.insertAdjacentElement('afterend', newRow);
      } else {
        row.insertAdjacentElement('beforebegin', newRow);
      }
    }

    if (action === 'addColRight' || action === 'addColLeft') {
      Array.from(table.rows).forEach((r) => {
        const td = r.cells[colIdx];
        const newCell = r.rowIndex === 0 ? document.createElement('th') : document.createElement('td');
        newCell.innerHTML = r.rowIndex === 0 ? 'Column' : '<br>';
        if (action === 'addColRight') {
          td.insertAdjacentElement('afterend', newCell);
        } else {
          td.insertAdjacentElement('beforebegin', newCell);
        }
      });
    }

    if (action === 'deleteRow') {
      if (rowCount > 1) row.remove();
    }

    if (action === 'deleteCol') {
      if (colCount > 1) {
        Array.from(table.rows).forEach((r) => {
          if (r.cells[colIdx]) r.cells[colIdx].remove();
        });
      }
    }

    if (action === 'deleteTable') {
      table.remove();
    }

    persistContent();
    setCtxMenu(null);
  };

  // Core: use execCommand for real WYSIWYG — preventDefault stops focus loss
  const cmd = (e: React.MouseEvent, command: string, value?: string) => {
    e.preventDefault(); // keep focus on editor
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    persistContent();
  };

  const insertHeading = (e: React.MouseEvent, tag: string) => {
    e.preventDefault();
    editorRef.current?.focus();
    document.execCommand('formatBlock', false, tag);
    persistContent();
  };

  const insertList = (e: React.MouseEvent, type: 'insertUnorderedList' | 'insertOrderedList') => {
    e.preventDefault();
    editorRef.current?.focus();
    document.execCommand(type, false);
    persistContent();
  };

  const insertHr = (e: React.MouseEvent) => {
    e.preventDefault();
    editorRef.current?.focus();
    document.execCommand('insertHTML', false, '<hr style="border:none;border-top:1px solid rgba(55,65,81,0.5);margin:1.5rem 0"/>');
    persistContent();
  };

  const insertTable = (e: React.MouseEvent) => {
    e.preventDefault();
    const el = editorRef.current;
    if (!el) return;
    el.focus();

    // Build table via DOM to avoid execCommand('insertHTML') mangling multi-line strings
    const table = document.createElement('table');
    table.className = 'doc-inserted-table';

    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    ['Column 1', 'Column 2', 'Column 3'].forEach(label => {
      const th = document.createElement('th');
      th.textContent = label;
      headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);

    const tbody = document.createElement('tbody');
    [1, 2].forEach(() => {
      const row = document.createElement('tr');
      [0, 1, 2].forEach(() => {
        const td = document.createElement('td');
        td.textContent = 'Cell';
        row.appendChild(td);
      });
      tbody.appendChild(row);
    });

    table.appendChild(thead);
    table.appendChild(tbody);

    // Insert a paragraph after so user can keep typing
    const after = document.createElement('p');
    after.innerHTML = '<br>';

    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      range.deleteContents();
      range.insertNode(after);
      range.insertNode(table);
      // Move cursor into the paragraph after the table
      range.setStart(after, 0);
      range.setEnd(after, 0);
      sel.removeAllRanges();
      sel.addRange(range);
    } else {
      el.appendChild(table);
      el.appendChild(after);
    }

    persistContent();
  };

  const insertQuote = (e: React.MouseEvent) => {
    e.preventDefault();
    editorRef.current?.focus();
    document.execCommand('formatBlock', false, 'blockquote');
    persistContent();
  };

  const addTag = (tag: string) => {
    if (!selectedFile || !tag.trim()) return;
    const current = selectedFile.tags || [];
    if (!current.includes(tag.trim())) updateFileTags(selectedFile.id, [...current, tag.trim()]);
    setTagInput('');
    setShowTagInput(false);
  };

  const removeTag = (tagToRemove: string) => {
    if (!selectedFile) return;
    updateFileTags(selectedFile.id, (selectedFile.tags || []).filter(t => t !== tagToRemove));
  };

  const lastEdited = selectedFile
    ? new Date(selectedFile.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '';

  const savePDF = () => {
    if (!selectedFile) return;
    const content = editorRef.current?.innerHTML ?? '';
    const htmlDoc = `<!DOCTYPE html>
<html>
  <head>
    <title>${selectedFile.title}</title>
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 14px; line-height: 1.7; color: #1a1a1a; padding: 48px 64px; max-width: 800px; margin: 0 auto; }
      h1 { font-size: 2rem; font-weight: 700; margin-bottom: 0.5rem; letter-spacing: -0.02em; }
      h2 { font-size: 1.4rem; font-weight: 600; margin: 1.5rem 0 0.5rem; }
      h3 { font-size: 1.1rem; font-weight: 600; margin: 1.2rem 0 0.4rem; }
      p { margin-bottom: 0.75rem; }
      ul, ol { margin: 0.5rem 0 0.75rem 1.5rem; }
      li { margin-bottom: 0.25rem; }
      blockquote { border-left: 3px solid #ccc; padding-left: 1rem; color: #555; margin: 1rem 0; }
      hr { border: none; border-top: 1px solid #ddd; margin: 1.5rem 0; }
      strong { font-weight: 700; }
      em { font-style: italic; }
      u { text-decoration: underline; }
      s { text-decoration: line-through; }
      table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
      th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; }
      th { background: #f5f5f5; font-weight: 600; }
      .doc-title { font-size: 1.8rem; font-weight: 700; margin-bottom: 2rem; padding-bottom: 1rem; border-bottom: 2px solid #eee; }
      @media print { body { padding: 0; } }
    </style>
  </head>
  <body>
    <div class="doc-title">${selectedFile.title}</div>
    ${content}
  </body>
</html>`;

    // Try iframe-based print (works in both browser and Tauri)
    const existing = document.getElementById('pdf-print-frame');
    if (existing) existing.remove();

    const iframe = document.createElement('iframe');
    iframe.id = 'pdf-print-frame';
    iframe.style.position = 'fixed';
    iframe.style.top = '-10000px';
    iframe.style.left = '-10000px';
    iframe.style.width = '800px';
    iframe.style.height = '600px';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!iframeDoc) {
      // Fallback: use window.open for browser mode
      const w = window.open('', '_blank');
      if (w) {
        w.document.write(htmlDoc);
        w.document.close();
        w.focus();
        setTimeout(() => { w.print(); w.close(); }, 300);
      }
      return;
    }

    iframeDoc.open();
    iframeDoc.write(htmlDoc);
    iframeDoc.close();

    setTimeout(() => {
      iframe.contentWindow?.print();
      setTimeout(() => iframe.remove(), 1000);
    }, 300);
  };

  if (!selectedFile) {
    return (
      <div className="h-full flex items-center justify-center" style={{ backgroundColor: 'rgb(13,18,26)' }}>
        <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: '15px', fontWeight: 500 }}>Select a file to start writing</span>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col" style={{ backgroundColor: 'rgb(13,18,26)' }}>

      {/* ── Top chrome bar ── */}
      <div
        className="flex items-center justify-between px-6 flex-shrink-0"
        style={{ height: '44px', borderBottom: '1px solid rgba(55,65,81,0.25)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            onMouseDown={(e) => { e.preventDefault(); togglePinFile(selectedFile.id); }}
            className="flex-shrink-0 transition-colors"
            style={{ color: selectedFile.isPinned ? 'rgb(251,191,36)' : 'rgba(100,116,139,0.4)' }}
            title={selectedFile.isPinned ? 'Unpin' : 'Pin document'}
          >
            <svg width="13" height="13" viewBox="0 0 14 14" fill="currentColor">
              <path d="M7 0l2 5h5l-4 3.5L11 14l-4-3.5L3 14l1-5.5L0 5h5z"/>
            </svg>
          </button>
          <span className="text-xs truncate" style={{ color: 'rgba(100,116,139,0.5)' }}>
            {selectedFile.title}
          </span>
        </div>
        {/* Save as PDF */}
        <button
          onClick={savePDF}
          className="flex items-center gap-1.5 flex-shrink-0"
          style={{
            fontSize: '11px', fontWeight: 600, padding: '4px 10px', borderRadius: '6px',
            background: 'rgba(34,211,238,0.07)', border: '1px solid rgba(34,211,238,0.2)',
            color: 'rgba(34,211,238,0.75)', cursor: 'pointer', transition: 'all 0.15s',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(34,211,238,0.13)'; (e.currentTarget as HTMLElement).style.color = 'rgb(34,211,238)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(34,211,238,0.07)'; (e.currentTarget as HTMLElement).style.color = 'rgba(34,211,238,0.75)'; }}
          title="Save as PDF"
        >
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 1v7M3 5l3 3 3-3"/>
            <path d="M1 9v1a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V9"/>
          </svg>
          Save as PDF
        </button>
      </div>

      {/* ── Toolbar ── */}
      <div
        className="flex items-center gap-0.5 px-4 flex-shrink-0"
        style={{
          height: '40px',
          borderBottom: '1px solid rgba(55,65,81,0.2)',
          backgroundColor: 'rgba(0,0,0,0.15)',
          overflowX: 'auto',
        }}
      >
        {/* Undo / Redo */}
        <ToolbarBtn onMouseDown={(e) => cmd(e, 'undo')} title="Undo (⌘Z)">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 4.5h4.5a2.5 2.5 0 0 1 0 5H6"/>
            <polyline points="5 2.5 3 4.5 5 6.5"/>
          </svg>
        </ToolbarBtn>
        <ToolbarBtn onMouseDown={(e) => cmd(e, 'redo')} title="Redo (⌘⇧Z)">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 4.5H4.5a2.5 2.5 0 0 0 0 5H6"/>
            <polyline points="7 2.5 9 4.5 7 6.5"/>
          </svg>
        </ToolbarBtn>

        <Sep />

        {/* Headings */}
        <ToolbarBtn onMouseDown={(e) => insertHeading(e, 'h1')} title="Heading 1">
          <span style={{ fontSize: '10px', fontWeight: 700 }}>H1</span>
        </ToolbarBtn>
        <ToolbarBtn onMouseDown={(e) => insertHeading(e, 'h2')} title="Heading 2">
          <span style={{ fontSize: '10px', fontWeight: 600 }}>H2</span>
        </ToolbarBtn>
        <ToolbarBtn onMouseDown={(e) => insertHeading(e, 'h3')} title="Heading 3">
          <span style={{ fontSize: '10px', fontWeight: 500 }}>H3</span>
        </ToolbarBtn>

        <Sep />

        {/* Text styles */}
        <ToolbarBtn onMouseDown={(e) => cmd(e, 'bold')} title="Bold">
          <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor">
            <path d="M3 2h3.5a2 2 0 0 1 0 4H3V2zm0 4h4a2 2 0 0 1 0 4H3V6z"/>
          </svg>
        </ToolbarBtn>
        <ToolbarBtn onMouseDown={(e) => cmd(e, 'italic')} title="Italic">
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <line x1="7" y1="2" x2="5" y2="10"/><line x1="4.5" y1="2" x2="8" y2="2"/><line x1="4" y1="10" x2="7.5" y2="10"/>
          </svg>
        </ToolbarBtn>
        <ToolbarBtn onMouseDown={(e) => cmd(e, 'underline')} title="Underline">
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M3 2v4a3 3 0 0 0 6 0V2"/><line x1="2" y1="10" x2="10" y2="10"/>
          </svg>
        </ToolbarBtn>
        <ToolbarBtn onMouseDown={(e) => cmd(e, 'strikeThrough')} title="Strikethrough">
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <line x1="2" y1="6" x2="10" y2="6"/>
            <path d="M4 4c0-1.1.9-2 2-2s2 .9 2 2"/>
            <path d="M4 8c0 1.1.9 2 2 2s2-.9 2-2"/>
          </svg>
        </ToolbarBtn>
        <ToolbarBtn onMouseDown={(e) => cmd(e, 'hiliteColor', 'rgba(251,191,36,0.35)')} title="Highlight">
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 2L7 10H5L3 6l2-1 1 3 2-6z"/><line x1="2" y1="11" x2="10" y2="11"/>
          </svg>
        </ToolbarBtn>

        <Sep />

        {/* Lists */}
        <ToolbarBtn onMouseDown={(e) => insertList(e, 'insertUnorderedList')} title="Bullet list">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <circle cx="2.5" cy="3.5" r="0.75" fill="currentColor" stroke="none"/>
            <circle cx="2.5" cy="8.5" r="0.75" fill="currentColor" stroke="none"/>
            <line x1="5" y1="3.5" x2="11" y2="3.5"/><line x1="5" y1="8.5" x2="11" y2="8.5"/>
          </svg>
        </ToolbarBtn>
        <ToolbarBtn onMouseDown={(e) => insertList(e, 'insertOrderedList')} title="Numbered list">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
            <text x="1" y="5" fontSize="5" fontWeight="600">1.</text>
            <text x="1" y="10" fontSize="5" fontWeight="600">2.</text>
            <rect x="5.5" y="2" width="5" height="1.2" rx="0.6"/>
            <rect x="5.5" y="7" width="5" height="1.2" rx="0.6"/>
          </svg>
        </ToolbarBtn>

        <Sep />

        {/* Blocks */}
        <ToolbarBtn onMouseDown={insertQuote} title="Quote block">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <line x1="2" y1="3" x2="2" y2="9"/><line x1="4" y1="4" x2="10" y2="4"/><line x1="4" y1="7" x2="9" y2="7"/>
          </svg>
        </ToolbarBtn>
        <ToolbarBtn onMouseDown={insertHr} title="Divider">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <line x1="1.5" y1="6" x2="10.5" y2="6"/>
          </svg>
        </ToolbarBtn>
        <ToolbarBtn onMouseDown={insertTable} title="Table">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1.5" y="2.5" width="9" height="7" rx="1"/>
            <line x1="1.5" y1="5" x2="10.5" y2="5"/>
            <line x1="5" y1="2.5" x2="5" y2="9.5"/>
            <line x1="8" y1="2.5" x2="8" y2="9.5"/>
          </svg>
        </ToolbarBtn>

        <Sep />

        {/* Alignment */}
        <ToolbarBtn onMouseDown={(e) => cmd(e, 'justifyLeft')} title="Align left">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <line x1="1.5" y1="3" x2="10.5" y2="3"/>
            <line x1="1.5" y1="6" x2="7.5" y2="6"/>
            <line x1="1.5" y1="9" x2="9" y2="9"/>
          </svg>
        </ToolbarBtn>
        <ToolbarBtn onMouseDown={(e) => cmd(e, 'justifyCenter')} title="Align center">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <line x1="1.5" y1="3" x2="10.5" y2="3"/>
            <line x1="3" y1="6" x2="9" y2="6"/>
            <line x1="2" y1="9" x2="10" y2="9"/>
          </svg>
        </ToolbarBtn>
        <ToolbarBtn onMouseDown={(e) => cmd(e, 'justifyRight')} title="Align right">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <line x1="1.5" y1="3" x2="10.5" y2="3"/>
            <line x1="4.5" y1="6" x2="10.5" y2="6"/>
            <line x1="3" y1="9" x2="10.5" y2="9"/>
          </svg>
        </ToolbarBtn>
        <ToolbarBtn onMouseDown={(e) => cmd(e, 'justifyFull')} title="Justify">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <line x1="1.5" y1="3" x2="10.5" y2="3"/>
            <line x1="1.5" y1="6" x2="10.5" y2="6"/>
            <line x1="1.5" y1="9" x2="10.5" y2="9"/>
          </svg>
        </ToolbarBtn>
      </div>

      {/* ── Document canvas ── */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto" style={{ maxWidth: '640px', paddingTop: '48px', paddingBottom: '80px', paddingLeft: '8px', paddingRight: '8px' }}>

          {/* Document title */}
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'rgb(226,232,240)', marginBottom: '0.75rem', lineHeight: 1.3, letterSpacing: '-0.02em' }}>
            {selectedFile.title}
          </h1>

          {/* Tags */}
          <div className="flex flex-wrap items-center gap-1.5 mb-8">
            {selectedFile.tags?.map(tag => (
              <span
                key={tag}
                className="inline-flex items-center gap-1"
                style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'rgba(34,211,238,0.08)', color: 'rgba(34,211,238,0.7)', border: '1px solid rgba(34,211,238,0.15)' }}
              >
                {tag}
                <button onMouseDown={(e) => { e.preventDefault(); removeTag(tag); }} style={{ color: 'rgba(34,211,238,0.5)', lineHeight: 1 }}>×</button>
              </span>
            ))}
            {showTagInput ? (
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') addTag(tagInput);
                  if (e.key === 'Escape') { setShowTagInput(false); setTagInput(''); }
                }}
                onBlur={() => { tagInput.trim() ? addTag(tagInput) : setShowTagInput(false); }}
                placeholder="tag name"
                autoFocus
                style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'rgba(255,255,255,0.05)', outline: 'none', border: '1px solid rgba(55,65,81,0.6)', color: 'rgb(209,213,219)', width: '90px' }}
              />
            ) : (
              <button
                onMouseDown={(e) => { e.preventDefault(); setShowTagInput(true); }}
                style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '4px', backgroundColor: 'transparent', color: 'rgba(100,116,139,0.45)', border: '1px dashed rgba(55,65,81,0.5)' }}
              >
                + tag
              </button>
            )}
          </div>

          {/* Rich text editor */}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            onContextMenu={handleContextMenu}
            onPaste={(e) => {
              e.preventDefault();
              const html = e.clipboardData.getData('text/html');
              const plain = e.clipboardData.getData('text/plain');
              if (html) {
                const temp = document.createElement('div');
                temp.innerHTML = html;
                // Recursively sanitize: strip visual styles, keep structure
                const sanitize = (el: Element) => {
                  if (el instanceof HTMLElement) {
                    // Strip all visual inline styles that break dark theme
                    const propsToRemove = [
                      'color', 'backgroundColor', 'background', 'backgroundImage',
                      'border', 'borderColor', 'borderTop', 'borderBottom', 'borderLeft', 'borderRight',
                      'fontSize', 'fontFamily', 'lineHeight', 'width', 'height', 'maxWidth', 'minWidth',
                    ];
                    propsToRemove.forEach(p => { (el.style as any)[p] = ''; });
                    // Remove class/id attrs from pasted content to avoid style conflicts
                    el.removeAttribute('class');
                    el.removeAttribute('id');
                  }
                  // Replace <font> tags with plain <span>
                  if (el.tagName === 'FONT') {
                    const span = document.createElement('span');
                    span.innerHTML = el.innerHTML;
                    el.replaceWith(span);
                    return;
                  }
                  // Tag tables with our class for consistent styling
                  if (el.tagName === 'TABLE') {
                    el.className = 'doc-inserted-table';
                  }
                  Array.from(el.children).forEach(child => sanitize(child));
                };
                sanitize(temp);
                document.execCommand('insertHTML', false, temp.innerHTML);
              } else if (plain) {
                // Fallback: convert plain text line breaks to paragraphs
                const escaped = plain
                  .replace(/&/g, '&amp;')
                  .replace(/</g, '&lt;')
                  .replace(/>/g, '&gt;')
                  .replace(/\n\n/g, '</p><p>')
                  .replace(/\n/g, '<br>');
                document.execCommand('insertHTML', false, `<p>${escaped}</p>`);
              }
              handleInput();
            }}
            data-placeholder="Start writing..."
            className="doc-editor-content"
            style={{
              outline: 'none',
              color: 'rgb(203,213,225)',
              fontSize: '15px',
              lineHeight: '1.85',
              minHeight: 'calc(100vh - 320px)',
            }}
          />
        </div>
      </div>

      {/* ── Table context menu ── */}
      {ctxMenu && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            top: ctxMenu.y,
            left: ctxMenu.x,
            zIndex: 1000,
            backgroundColor: 'rgb(22,28,38)',
            border: '1px solid rgba(55,65,81,0.6)',
            borderRadius: '8px',
            padding: '4px',
            minWidth: '180px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
          }}
        >
          {[
            { label: 'Add row above',    action: 'addRowAbove', icon: '↑' },
            { label: 'Add row below',    action: 'addRowBelow', icon: '↓' },
            { label: 'Add column left',  action: 'addColLeft',  icon: '←' },
            { label: 'Add column right', action: 'addColRight', icon: '→' },
          ].map(({ label, action, icon }) => (
            <button
              key={action}
              onClick={() => tableAction(action)}
              className="w-full flex items-center gap-2 px-3 py-1.5 rounded text-left"
              style={{ fontSize: '12px', color: 'rgb(203,213,225)' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <span style={{ color: 'rgba(34,211,238,0.7)', fontSize: '11px', width: '12px' }}>{icon}</span>
              {label}
            </button>
          ))}
          <div style={{ height: '1px', backgroundColor: 'rgba(55,65,81,0.4)', margin: '4px 0' }} />
          {[
            { label: 'Delete row',    action: 'deleteRow'   },
            { label: 'Delete column', action: 'deleteCol'   },
            { label: 'Delete table',  action: 'deleteTable' },
          ].map(({ label, action }) => (
            <button
              key={action}
              onClick={() => tableAction(action)}
              className="w-full flex items-center gap-2 px-3 py-1.5 rounded text-left"
              style={{ fontSize: '12px', color: 'rgba(248,113,113,0.8)' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(248,113,113,0.08)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <span style={{ fontSize: '11px', width: '12px' }}>×</span>
              {label}
            </button>
          ))}
        </div>
      )}

      {/* ── Footer ── */}
      <div
        className="flex items-center justify-between px-6 flex-shrink-0"
        style={{ height: '32px', borderTop: '1px solid rgba(55,65,81,0.2)', fontSize: '10px', color: 'rgba(100,116,139,0.4)' }}
      >
        <span>{wordCount} {wordCount === 1 ? 'word' : 'words'}</span>
        <span>Edited {lastEdited}</span>
      </div>
    </div>
  );
};

export default EditorPanel;
