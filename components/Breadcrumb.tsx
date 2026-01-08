'use client';

/**
 * 面包屑导航组件
 * 显示当前笔记的嵌套路径
 */

import { Note } from '@/lib/storage';

interface BreadcrumbProps {
  notes: Note[];
  currentNoteId: string | null;
  onNavigate: (noteId: string) => void;
}

export default function Breadcrumb({ notes, currentNoteId, onNavigate }: BreadcrumbProps) {
  // 构建面包屑路径
  const buildBreadcrumb = (noteId: string | null): Note[] => {
    if (!noteId) return [];
    
    const note = notes.find(n => n.id === noteId);
    if (!note) return [];
    
    const path: Note[] = [];
    let current: Note | undefined = note;
    
    // 向上查找父笔记
    while (current) {
      path.unshift(current);
      if (current.parentId) {
        current = notes.find(n => n.id === current!.parentId);
      } else {
        current = undefined;
      }
    }
    
    return path;
  };

  const breadcrumb = buildBreadcrumb(currentNoteId);

  if (breadcrumb.length <= 1) {
    return null; // 如果是根笔记，不显示面包屑
  }

  return (
    <div className="flex items-center gap-2 px-4 py-2 text-sm text-[var(--notion-text-secondary)] border-b border-[var(--notion-border)] bg-[var(--notion-sidebar-bg)]">
      {breadcrumb.map((note, index) => (
        <div key={note.id} className="flex items-center gap-2">
          {index > 0 && (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          )}
          <button
            onClick={() => onNavigate(note.id)}
            className={`hover:text-[var(--notion-text)] transition-colors ${
              index === breadcrumb.length - 1 ? 'text-[var(--notion-text)] font-medium' : ''
            }`}
          >
            {note.title || '未命名笔记'}
          </button>
        </div>
      ))}
    </div>
  );
}
