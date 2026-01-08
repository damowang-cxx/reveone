'use client';

/**
 * 侧边栏组件
 * 显示笔记列表和操作按钮
 */

import { useState, useEffect } from 'react';
import { Note } from '@/lib/storage';
import { getStorageService } from '@/lib/storage';

interface SidebarProps {
  notes: Note[];
  currentNoteId: string | null;
  onNoteSelect: (noteId: string) => void;
  onNoteCreate: () => void;
  onNoteDelete: (noteId: string) => void;
}

export default function Sidebar({
  notes,
  currentNoteId,
  onNoteSelect,
  onNoteCreate,
  onNoteDelete,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredNotes, setFilteredNotes] = useState(notes);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredNotes(notes);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredNotes(
        notes.filter(
          note =>
            note.title.toLowerCase().includes(query) ||
            note.content?.some((block: any) =>
              JSON.stringify(block).toLowerCase().includes(query)
            )
        )
      );
    }
  }, [searchQuery, notes]);

  const handleDelete = async (e: React.MouseEvent, noteId: string) => {
    e.stopPropagation();
    if (confirm('确定要删除这个笔记吗？')) {
      await getStorageService().deleteNote(noteId);
      onNoteDelete(noteId);
    }
  };

  return (
    <div className="h-full flex flex-col bg-[var(--notion-sidebar-bg)] border-r border-[var(--notion-border)]">
      {/* 头部 */}
      <div className="p-5 border-b border-[var(--notion-border)]">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-[var(--notion-text)] tracking-tight">
            笔记
          </h1>
          <button
            onClick={onNoteCreate}
            className="px-4 py-2 text-sm font-medium bg-[var(--notion-blue)] text-white rounded-lg hover:bg-[var(--notion-blue-hover)] transition-all duration-200 shadow-sm hover:shadow-md active:scale-95"
            title="创建新笔记"
          >
            <span className="mr-1">+</span>新建
          </button>
        </div>
        
        {/* 搜索框 */}
        <div className="relative">
          <input
            type="text"
            placeholder="搜索笔记..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2.5 text-sm bg-[var(--notion-bg)] border border-[var(--notion-border)] rounded-lg text-[var(--notion-text)] placeholder:text-[var(--notion-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--notion-blue)] focus:border-transparent transition-all duration-200"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--notion-text-secondary)] hover:text-[var(--notion-text)] transition-colors"
              title="清除搜索"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* 笔记列表 */}
      <div className="flex-1 overflow-y-auto">
        {filteredNotes.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-[var(--notion-text-secondary)] text-sm mb-2">
              {searchQuery ? (
                <>
                  <div className="text-4xl mb-3">🔍</div>
                  <div>没有找到匹配的笔记</div>
                </>
              ) : (
                <>
                  <div className="text-4xl mb-3">📝</div>
                  <div>还没有笔记</div>
                  <div className="text-xs mt-1 text-[var(--notion-text-secondary)]">
                    点击上方"新建"按钮创建第一个笔记
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="p-2">
            {filteredNotes.map((note) => (
              <div
                key={note.id}
                onClick={() => onNoteSelect(note.id)}
                className={`p-3 mb-1.5 rounded-lg cursor-pointer group transition-all duration-200 ${
                  currentNoteId === note.id
                    ? 'bg-[var(--notion-selected)] shadow-sm'
                    : 'hover:bg-[var(--notion-hover)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className={`font-semibold text-[var(--notion-text)] truncate mb-1.5 text-sm ${
                      currentNoteId === note.id ? 'text-[var(--notion-text)]' : ''
                    }`}>
                      {note.title || '未命名笔记'}
                    </div>
                    <div className="text-xs text-[var(--notion-text-secondary)]">
                      {new Date(note.updatedAt).toLocaleDateString('zh-CN', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDelete(e, note.id)}
                    className="opacity-0 group-hover:opacity-100 text-[var(--notion-text-secondary)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 rounded p-1 flex-shrink-0"
                    title="删除笔记"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
