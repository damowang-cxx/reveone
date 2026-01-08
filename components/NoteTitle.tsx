'use client';

/**
 * 笔记标题编辑组件
 * 独立的标题编辑功能，与编辑器内容脱钩
 */

import { useState, useEffect, useRef } from 'react';

interface NoteTitleProps {
  title: string;
  onTitleChange: (title: string) => void;
}

export default function NoteTitle({ title, onTitleChange }: NoteTitleProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);

  // 当外部标题变化时更新编辑值
  useEffect(() => {
    setEditValue(title);
  }, [title]);

  // 聚焦输入框
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleClick = () => {
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    const trimmedTitle = editValue.trim() || '未命名笔记';
    if (trimmedTitle !== title) {
      onTitleChange(trimmedTitle);
    } else {
      setEditValue(title);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      inputRef.current?.blur();
    }
    if (e.key === 'Escape') {
      setEditValue(title);
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className="flex-1 px-3 py-1.5 text-base font-semibold bg-[var(--notion-bg)] border-2 border-[var(--notion-blue)] rounded-lg text-[var(--notion-text)] focus:outline-none focus:ring-2 focus:ring-[var(--notion-blue)] focus:ring-offset-2 transition-all duration-200"
        style={{ minWidth: '200px' }}
        placeholder="输入笔记标题..."
      />
    );
  }

  return (
    <div
      onClick={handleClick}
      className="flex-1 px-3 py-1.5 text-base font-semibold text-[var(--notion-text)] cursor-text hover:bg-[var(--notion-hover)] rounded-lg transition-all duration-200 group"
      title="点击编辑标题"
    >
      <span className="flex items-center gap-2">
        <span>{title || '未命名笔记'}</span>
        <svg className="w-4 h-4 opacity-0 group-hover:opacity-50 text-[var(--notion-text-secondary)] transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      </span>
    </div>
  );
}
