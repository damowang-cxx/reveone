'use client';

/**
 * 主页面
 * 整合侧边栏、编辑器和主题系统
 */

import { useState, useEffect } from 'react';
import { Note, getStorageService } from '@/lib/storage';
import Sidebar from '@/components/Sidebar';
import Editor from '@/components/Editor';
import ThemeToggle from '@/components/ThemeToggle';
import NoteTitle from '@/components/NoteTitle';
import Breadcrumb from '@/components/Breadcrumb';
import { getThemeManager } from '@/lib/themes';

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [currentNote, setCurrentNote] = useState<Note | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 初始化主题
  useEffect(() => {
    getThemeManager();
  }, []);

  // 加载笔记列表
  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      setIsLoading(true);
      const storage = getStorageService();
      const allNotes = await storage.getAllNotes();
      setNotes(allNotes);
      
      // 如果有笔记，默认选择第一个
      if (allNotes.length > 0 && !currentNote) {
        setCurrentNote(allNotes[0]);
      }
    } catch (error) {
      console.error('Failed to load notes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 创建新笔记
  const handleCreateNote = async (parentId?: string) => {
    try {
      const storage = getStorageService();
      const newNote = await storage.createNote('未命名笔记', null, parentId);
      setNotes((prev) => [newNote, ...prev]);
      setCurrentNote(newNote);
      return newNote.id;
    } catch (error) {
      console.error('Failed to create note:', error);
      throw error;
    }
  };

  // 创建嵌套笔记（从 page 块创建）
  const handleCreatePage = async (parentId?: string) => {
    return await handleCreateNote(parentId);
  };

  // 打开嵌套笔记（点击 page 块）
  const handleOpenPage = async (noteId: string) => {
    await handleSelectNote(noteId);
  };

  // 选择笔记
  const handleSelectNote = async (noteId: string) => {
    try {
      const storage = getStorageService();
      const note = await storage.getNoteById(noteId);
      if (note) {
        setCurrentNote(note);
      }
    } catch (error) {
      console.error('Failed to select note:', error);
    }
  };

  // 更新笔记内容
  const handleUpdateNote = async (content: any) => {
    if (!currentNote) return;

    try {
      const storage = getStorageService();
      const updatedNote = await storage.updateNote(currentNote.id, { content });
      setCurrentNote(updatedNote);
      
      // 更新列表中的笔记
      setNotes((prev) =>
        prev.map((note) => (note.id === updatedNote.id ? updatedNote : note))
      );
    } catch (error) {
      console.error('Failed to update note:', error);
    }
  };

  // 更新笔记标题
  const handleTitleChange = async (title: string) => {
    if (!currentNote) return;

    try {
      const storage = getStorageService();
      // 如果标题为空，使用默认标题
      const titleToSave = title.trim() || '未命名笔记';
      const updatedNote = await storage.updateNote(currentNote.id, { title: titleToSave });
      setCurrentNote(updatedNote);
      
      // 更新列表中的笔记
      setNotes((prev) =>
        prev.map((note) => (note.id === updatedNote.id ? updatedNote : note))
      );

      // 如果这个笔记是某个笔记的 page 块，更新父笔记中的 page 块标题
      if (currentNote.parentId) {
        await updatePageBlockTitleInParent(currentNote.parentId, currentNote.id, titleToSave);
      }
    } catch (error) {
      console.error('Failed to update title:', error);
    }
  };

  // 更新父笔记中 page 块的标题
  const updatePageBlockTitleInParent = async (parentId: string, childNoteId: string, newTitle: string) => {
    try {
      const storage = getStorageService();
      const parentNote = await storage.getNoteById(parentId);
      if (!parentNote || !parentNote.content) return;

      // 查找并更新 page 块
      const updatedContent = (parentNote.content as any[]).map((block: any) => {
        if (block.type === 'page' && block.props.noteId === childNoteId) {
          return {
            ...block,
            props: {
              ...block.props,
              title: newTitle,
            },
          };
        }
        return block;
      });

      // 更新父笔记
      await storage.updateNote(parentId, { content: updatedContent });
      
      // 如果父笔记是当前笔记，更新当前笔记
      if (currentNote?.id === parentId) {
        const updatedParent = await storage.getNoteById(parentId);
        if (updatedParent) {
          setCurrentNote(updatedParent);
        }
      }

      // 更新列表中的笔记
      setNotes((prev) =>
        prev.map((note) => {
          if (note.id === parentId) {
            return { ...note, content: updatedContent };
          }
          return note;
        })
      );
    } catch (error) {
      console.error('Failed to update page block title in parent:', error);
    }
  };

  // 删除笔记
  const handleDeleteNote = async (noteId: string) => {
    try {
      const storage = getStorageService();
      await storage.deleteNote(noteId);
      
      // 从列表中移除
      setNotes((prev) => prev.filter((note) => note.id !== noteId));
      
      // 如果删除的是当前笔记，选择其他笔记
      if (currentNote?.id === noteId) {
        const remainingNotes = notes.filter((note) => note.id !== noteId);
        setCurrentNote(remainingNotes.length > 0 ? remainingNotes[0] : null);
      }
    } catch (error) {
      console.error('Failed to delete note:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[var(--notion-bg)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--notion-blue)] mx-auto mb-4"></div>
          <div className="text-[var(--notion-text-secondary)]">加载中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[var(--notion-bg)] overflow-hidden">
      {/* 侧边栏 */}
      <div className="w-72 flex-shrink-0 border-r border-[var(--notion-border)]">
        <Sidebar
          notes={notes}
          currentNoteId={currentNote?.id || null}
          onNoteSelect={handleSelectNote}
          onNoteCreate={handleCreateNote}
          onNoteDelete={handleDeleteNote}
        />
      </div>

      {/* 主编辑区域 */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* 面包屑导航 */}
        {currentNote && (
          <Breadcrumb
            notes={notes}
            currentNoteId={currentNote.id}
            onNavigate={handleSelectNote}
          />
        )}

        {/* 顶部工具栏 */}
        <div className="h-14 flex items-center justify-between px-6 border-b border-[var(--notion-border)] bg-[var(--notion-bg)] shadow-sm">
          {currentNote ? (
            <NoteTitle
              title={currentNote.title}
              onTitleChange={handleTitleChange}
            />
          ) : (
            <div className="text-sm text-[var(--notion-text-secondary)] flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>未选择笔记</span>
            </div>
          )}
          <ThemeToggle />
        </div>

        {/* 编辑器 */}
        <div className="flex-1 overflow-hidden">
          <Editor
            note={currentNote}
            onUpdate={handleUpdateNote}
            onCreatePage={handleCreatePage}
            onOpenPage={handleOpenPage}
          />
        </div>
      </div>
    </div>
  );
}
