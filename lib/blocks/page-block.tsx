'use client';

/**
 * Page 块类型定义
 * 类似 Notion 的 page 块，可以嵌套其他笔记
 */

import React from 'react';
import { 
  BlockNoteEditor, 
  BlockSchema, 
  InlineContentSchema, 
  StyleSchema,
} from '@blocknote/core';
import { 
  DefaultReactSuggestionItem,
  createReactBlockSpec,
  ReactCustomBlockRenderProps,
} from '@blocknote/react';
import { RiFileTextLine } from 'react-icons/ri';

// Page 块的 React 组件
const PageBlockComponent = (
  props: ReactCustomBlockRenderProps<'page', { noteId: { default: string }; title: { default: string } }, 'none'> & {
    onOpenNote?: (noteId: string) => void;
  }
) => {
  const { block, onOpenNote } = props;
  const noteId = block.props.noteId;
  const title = block.props.title || '未命名笔记';

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (noteId && onOpenNote) {
      onOpenNote(noteId);
    }
  };

  return (
    <div
      className="page-block-wrapper my-2 cursor-pointer group"
      onClick={handleClick}
      contentEditable={false}
    >
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--notion-border)] hover:bg-[var(--notion-hover)] hover:border-[var(--notion-blue)] transition-all duration-200">
        <span className="text-lg flex-shrink-0">📄</span>
        <span className="flex-1 font-medium text-[var(--notion-text)] truncate">
          {title}
        </span>
        <svg 
          className="w-4 h-4 opacity-0 group-hover:opacity-100 text-[var(--notion-text-secondary)] transition-opacity flex-shrink-0" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </div>
  );
};

// 创建 Page 块规范
export const createPageBlockSpec = (onOpenNote?: (noteId: string) => void) => {
  return createReactBlockSpec(
    {
      type: 'page',
      propSchema: {
        noteId: {
          default: '' as const,
        },
        title: {
          default: '未命名笔记' as const,
        },
      },
      content: 'none',
    },
    {
      render: (props: any) => <PageBlockComponent {...props} onOpenNote={onOpenNote} />,
      parse: (element) => {
        const noteId = element.getAttribute('data-note-id') || '';
        const title = element.getAttribute('data-title') || '未命名笔记';
        return {
          noteId,
          title,
        };
      },
      // toExternalHTML 在 React 块中不需要，因为使用 render 函数
    }
  );
};

// Slash menu 项创建函数
export const createPageBlockSlashMenuItem = (
  editor: any,
  onCreatePage: () => Promise<string>
): DefaultReactSuggestionItem => {
  return {
    title: 'Page',
    onItemClick: async () => {
      try {
        console.log('[Page Block] Execute: Creating page block');
        const noteId = await onCreatePage();
        console.log('[Page Block] Execute: Got noteId:', noteId);
        
        const currentBlock = editor.getTextCursorPosition().block;
        console.log('[Page Block] Execute: Current block:', currentBlock);
        
        await editor.insertBlocks(
          [
            {
              type: 'page',
              props: {
                noteId,
                title: '未命名笔记',
              },
            },
          ],
          currentBlock,
          'after'
        );
        console.log('[Page Block] Execute: Page block inserted successfully');
      } catch (error) {
        console.error('[Page Block] Execute: Error inserting page block:', error);
        throw error;
      }
    },
    aliases: ['page', '笔记', 'notebook', '页面'],
    group: '其他',
    icon: <RiFileTextLine size={18} />,
    subtext: '创建一个嵌套笔记',
  };
};
