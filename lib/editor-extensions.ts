/**
 * 编辑器扩展系统
 * 这里定义了如何扩展编辑器的块类型和功能
 * 
 * 使用示例：
 * 1. 添加自定义块类型
 * 2. 添加自定义工具栏按钮
 * 3. 集成 AI 功能
 * 4. 添加自定义快捷键
 */

import { BlockNoteEditor, BlockSchema, InlineContentSchema, StyleSchema } from '@blocknote/core';

// 扩展接口定义
export interface EditorExtension {
  name: string;
  version: string;
  
  // 初始化扩展
  initialize(editor: BlockNoteEditor<BlockSchema, InlineContentSchema, StyleSchema>): void;
  
  // 清理扩展
  cleanup?(): void;
}

// 扩展注册表
class ExtensionRegistry {
  private extensions: Map<string, EditorExtension> = new Map();

  // 注册扩展
  register(extension: EditorExtension) {
    this.extensions.set(extension.name, extension);
  }

  // 获取扩展
  get(name: string): EditorExtension | undefined {
    return this.extensions.get(name);
  }

  // 获取所有扩展
  getAll(): EditorExtension[] {
    return Array.from(this.extensions.values());
  }

  // 移除扩展
  unregister(name: string) {
    const extension = this.extensions.get(name);
    if (extension?.cleanup) {
      extension.cleanup();
    }
    this.extensions.delete(name);
  }
}

// 全局扩展注册表实例
export const extensionRegistry = new ExtensionRegistry();

/**
 * 示例：如何创建自定义扩展
 * 
 * export class CustomBlockExtension implements EditorExtension {
 *   name = 'custom-block';
 *   version = '1.0.0';
 * 
 *   initialize(editor: BlockNoteEditor) {
 *     // 在这里添加自定义块类型或功能
 *     // 例如：添加自定义块、工具栏按钮等
 *   }
 * 
 *   cleanup() {
 *     // 清理资源
 *   }
 * }
 * 
 * // 使用扩展
 * extensionRegistry.register(new CustomBlockExtension());
 */
