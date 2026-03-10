import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Domain {
  id: string;
  name: string;
  createdAt: string;
}

export interface File {
  id: string;
  domainId: string;
  title: string;
  content: string;
  tags: string[];
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

interface DocumentationState {
  domains: Domain[];
  files: File[];
  selectedDomainId: string | null;
  selectedFileId: string | null;
  
  // Domain actions
  addDomain: (name: string) => void;
  updateDomain: (id: string, name: string) => void;
  deleteDomain: (id: string) => void;
  selectDomain: (id: string | null) => void;
  
  // File actions
  addFile: (domainId: string, title: string) => void;
  updateFileTags: (id: string, tags: string[]) => void;
  togglePinFile: (id: string) => void;
  updateFile: (id: string, updates: Partial<File>) => void;
  deleteFile: (id: string) => void;
  selectFile: (id: string | null) => void;
  
  // Getters
  getFilesByDomain: (domainId: string) => File[];
  getSelectedDomain: () => Domain | null;
  getSelectedFile: () => File | null;
}

export const useDocumentationStore = create<DocumentationState>()(persist((set, get) => ({
  domains: [],
  files: [],
  selectedDomainId: null,
  selectedFileId: null,

  addDomain: (name) => {
    const newDomain: Domain = {
      id: `domain-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: name.trim(),
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      domains: [...state.domains, newDomain],
      selectedDomainId: newDomain.id,
      selectedFileId: null,
    }));
  },

  updateDomain: (id, name) => {
    set((state) => ({
      domains: state.domains.map((d) => (d.id === id ? { ...d, name: name.trim() } : d)),
    }));
  },

  deleteDomain: (id) => {
    set((state) => ({
      domains: state.domains.filter((d) => d.id !== id),
      files: state.files.filter((f) => f.domainId !== id),
      selectedDomainId: state.selectedDomainId === id ? null : state.selectedDomainId,
      selectedFileId: state.selectedFileId && state.files.find(f => f.id === state.selectedFileId)?.domainId === id ? null : state.selectedFileId,
    }));
  },

  selectDomain: (id) => {
    set({ selectedDomainId: id, selectedFileId: null });
  },

  addFile: (domainId, title) => {
    const newFile: File = {
      id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      domainId,
      title: title.trim(),
      content: '',
      tags: [],
      isPinned: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set((state) => ({ files: [...state.files, newFile] }));
  },

  updateFile: (id, updates) => {
    set((state) => ({
      files: state.files.map((f) => 
        f.id === id 
          ? { ...f, ...updates, updatedAt: new Date().toISOString() }
          : f
      ),
    }));
  },

  deleteFile: (id) => {
    set((state) => ({
      files: state.files.filter((f) => f.id !== id),
      selectedFileId: state.selectedFileId === id ? null : state.selectedFileId,
    }));
  },

  selectFile: (id) => {
    set({ selectedFileId: id });
  },

  getFilesByDomain: (domainId) => {
    const files = get().files.filter((f) => f.domainId === domainId);
    // Sort: pinned first, then by updatedAt
    return files.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  },

  updateFileTags: (id, tags) => {
    set((state) => ({
      files: state.files.map((f) => 
        f.id === id 
          ? { ...f, tags, updatedAt: new Date().toISOString() }
          : f
      ),
    }));
  },

  togglePinFile: (id) => {
    set((state) => ({
      files: state.files.map((f) => 
        f.id === id 
          ? { ...f, isPinned: !f.isPinned, updatedAt: new Date().toISOString() }
          : f
      ),
    }));
  },

  getSelectedDomain: () => {
    const { domains, selectedDomainId } = get();
    return domains.find((d) => d.id === selectedDomainId) || null;
  },

  getSelectedFile: () => {
    const { files, selectedFileId } = get();
    return files.find((f) => f.id === selectedFileId) || null;
  },
}), { name: 'docs-store' }));
