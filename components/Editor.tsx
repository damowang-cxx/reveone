'use client';

/**
 * 可扩展的块编辑器组件
 * 基于 BlockNote，支持插件扩展
 */

import { BlockNoteEditor, BlockSchema, InlineContentSchema, StyleSchema } from '@blocknote/core';
import { useCreateBlockNote, getDefaultReactSlashMenuItems, SuggestionMenuController } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/core/fonts/inter.css';
import '@blocknote/mantine/style.css';
import { useEffect, useRef, useState, useMemo } from 'react';
import { Note } from '@/lib/storage';
import { getThemeManager } from '@/lib/themes';
import { createPageBlockSpec, createPageBlockSlashMenuItem } from '@/lib/blocks/page-block';

interface EditorProps {
  note: Note | null;
  onUpdate?: (content: any) => void;
  onCreatePage?: (parentId?: string) => Promise<string>;
  onOpenPage?: (noteId: string) => void;
}

export default function Editor({ note, onUpdate, onCreatePage, onOpenPage }: EditorProps) {
  const isUpdatingRef = useRef(false);
  const previousNoteIdRef = useRef<string | null>(null);
  const [currentTheme, setCurrentTheme] = useState<'light' | 'dark'>('light');

  // 订阅主题变化
  useEffect(() => {
    const themeManager = getThemeManager();
    const currentThemeObj = themeManager.getTheme();
    // 赛博朋克主题也使用深色模式
    setCurrentTheme(currentThemeObj.name === 'notion-light' ? 'light' : 'dark');

    const unsubscribe = themeManager.subscribe((theme) => {
      // 赛博朋克主题也使用深色模式
      setCurrentTheme(theme.name === 'notion-light' ? 'light' : 'dark');
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // 创建编辑器实例（只创建一次）
  const editor = useCreateBlockNote(
    {
      initialContent: undefined, // 稍后通过 replaceBlocks 设置
      // 添加自定义 page 块
      blockSpecs: {
        page: createPageBlockSpec(onOpenPage),
      },
    },
    [onOpenPage] // 当 onOpenPage 变化时重新创建
  );

  // 创建自定义 slash menu 项（包含 page 块）
  const getSlashMenuItems = useMemo(() => {
    if (!editor) {
      console.log('[Page Block] Editor not ready');
      return undefined;
    }

    // 如果 onCreatePage 不存在，返回 undefined 使用默认项
    if (!onCreatePage) {
      console.log('[Page Block] onCreatePage not provided, using default slash menu');
      return undefined;
    }

    console.log('[Page Block] Setting up custom slash menu with page block');
    const pageMenuItem = createPageBlockSlashMenuItem(
      editor,
      async () => {
        try {
          console.log('[Page Block] Creating page, parentId:', note?.id);
          const noteId = await onCreatePage(note?.id);
          console.log('[Page Block] Created page with id:', noteId);
          return noteId;
        } catch (error) {
          console.error('[Page Block] Failed to create page:', error);
          throw error;
        }
      }
    );

    return async (query: string) => {
      try {
        console.log('[Page Block] getSlashMenuItems called with query:', query);
        const defaultItems = getDefaultReactSlashMenuItems(editor);
        const allItems = [...defaultItems, pageMenuItem];
        
        console.log('[Page Block] Total items:', allItems.length);
        console.log('[Page Block] Item titles:', allItems.map(item => item.title));
        
        // 如果没有查询，返回所有项
        if (!query || query.trim() === '') {
          console.log('[Page Block] No query, returning all items');
          return allItems;
        }
        
        // 过滤匹配的项
        const lowerQuery = query.toLowerCase();
        const filtered = allItems.filter(item => 
          item.title.toLowerCase().includes(lowerQuery) ||
          item.aliases?.some((alias: string) => alias.toLowerCase().includes(lowerQuery))
        );
        console.log('[Page Block] Filtered items:', filtered.map(item => item.title));
        return filtered;
      } catch (error) {
        console.error('[Page Block] Error getting slash menu items:', error);
        return getDefaultReactSlashMenuItems(editor);
      }
    };
  }, [editor, onCreatePage, note?.id]);

  // 当笔记变化时更新编辑器内容
  useEffect(() => {
    if (!note || !editor) return;
    
    // 如果笔记 ID 没有变化，不需要更新
    if (previousNoteIdRef.current === note.id) return;
    
    previousNoteIdRef.current = note.id;
    isUpdatingRef.current = true;

    // 使用 setTimeout 确保编辑器视图已准备好
    const timeoutId = setTimeout(() => {
      try {
        // 更新编辑器内容
        const content = note.content;
        if (content && Array.isArray(content) && content.length > 0) {
          editor.replaceBlocks(editor.document, content);
        } else {
          // 如果内容为空，清空编辑器
          editor.replaceBlocks(editor.document, []);
        }
      } catch (error) {
        console.warn('Failed to update editor content:', error);
      } finally {
        // 重置标志
        setTimeout(() => {
          isUpdatingRef.current = false;
        }, 100);
      }
    }, 0);

    return () => {
      clearTimeout(timeoutId);
    };
    // 只依赖 note.id 和 editor，不依赖 note.content（因为它是数组，引用会变化）
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note?.id, editor]);

  // 订阅编辑器内容变化
  useEffect(() => {
    if (!editor) return;

    const unsubscribe = editor.onChange(() => {
      if (isUpdatingRef.current) return;

      try {
        const blocks = editor.document;
        if (onUpdate) {
          onUpdate(blocks);
        }
      } catch (error) {
        // 编辑器视图可能还未准备好，忽略错误
        console.warn('Editor view not ready:', error);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [editor, onUpdate]);

  if (!note) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[var(--notion-text-secondary)] px-4">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">📄</div>
          <h3 className="text-lg font-semibold text-[var(--notion-text)] mb-2">
            选择一个笔记开始编辑
          </h3>
          <p className="text-sm text-[var(--notion-text-secondary)]">
            从左侧选择一个笔记，或点击"新建"按钮创建新笔记
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full overflow-auto bg-[var(--notion-bg)]">
      <div className="max-w-3xl mx-auto px-8 py-16">
        <BlockNoteView 
          editor={editor}
          theme={currentTheme}
          slashMenu={false}
        >
          {/* 自定义 slash menu，添加 page 块选项 */}
          {getSlashMenuItems && (
            <SuggestionMenuController
              triggerCharacter="/"
              getItems={getSlashMenuItems}
            />
          )}
        </BlockNoteView>
      </div>
    </div>
  );
}
