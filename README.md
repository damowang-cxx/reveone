# 笔记软件 - Notion-like 块编辑器

一个可扩展的笔记软件，基于 Next.js 16 + React 19 + BlockNote，支持类 Notion 的块编辑器体验。

## ✨ 特性

- 📝 **块编辑器** - 基于 BlockNote 的类 Notion 块编辑器
- 🎨 **可扩展主题系统** - 支持主题切换，方便后续添加新主题
- 💾 **本地存储** - 使用 IndexedDB 存储笔记数据
- 🔌 **可扩展架构** - 支持插件和自定义块类型
- 🎯 **现代化 UI** - 类似 Notion 的简洁界面

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 运行开发服务器

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看应用。

## 📁 项目结构

```
├── app/                    # Next.js App Router
│   ├── page.tsx           # 主页面
│   ├── layout.tsx         # 根布局
│   └── globals.css        # 全局样式和主题变量
├── components/            # React 组件
│   ├── Editor.tsx         # 块编辑器组件
│   ├── Sidebar.tsx        # 侧边栏组件
│   └── ThemeToggle.tsx    # 主题切换组件
├── lib/                   # 工具库
│   ├── storage.ts         # 本地存储服务（IndexedDB）
│   ├── themes.ts          # 主题管理系统
│   └── editor-extensions.ts # 编辑器扩展系统
└── public/                # 静态资源
```

## 🎨 主题系统

主题系统设计为可扩展的架构，方便添加新主题：

### 添加新主题

在 `lib/themes.ts` 中添加新主题：

```typescript
export const customTheme: Theme = {
  name: 'custom-theme',
  displayName: '自定义主题',
  colors: {
    bg: '#ffffff',
    sidebarBg: '#f5f5f5',
    // ... 其他颜色
  },
};

// 添加到 themes 数组
export const themes: Theme[] = [
  notionLightTheme,
  notionDarkTheme,
  customTheme, // 新主题
];
```

### 使用主题

主题会自动应用到全局 CSS 变量，组件中可以直接使用：

```css
background: var(--notion-bg);
color: var(--notion-text);
```

## 🔌 扩展编辑器

### 添加自定义块类型

编辑器基于 BlockNote，支持扩展。参考 `lib/editor-extensions.ts` 中的扩展系统。

### 示例：添加自定义块

```typescript
import { extensionRegistry } from '@/lib/editor-extensions';

class CustomBlockExtension implements EditorExtension {
  name = 'custom-block';
  version = '1.0.0';
  
  initialize(editor: BlockNoteEditor) {
    // 添加自定义块类型
  }
}

extensionRegistry.register(new CustomBlockExtension());
```

## 💾 数据存储

当前使用 IndexedDB 进行本地存储，所有数据保存在浏览器中。

### 存储结构

- **数据库名称**: `notes-db`
- **存储对象**: `notes`
- **索引**: `createdAt`, `updatedAt`, `title`

### 后续扩展

存储服务设计为可扩展的，后续可以轻松添加：
- 云同步功能
- 后端 API 集成
- 数据导出/导入

## 🛠️ 技术栈

- **框架**: Next.js 16
- **UI**: React 19
- **编辑器**: BlockNote
- **样式**: Tailwind CSS 4
- **存储**: IndexedDB
- **类型**: TypeScript

## 📝 开发计划

- [x] 基础块编辑器
- [x] 主题系统
- [x] 本地存储
- [ ] 自定义块类型
- [ ] 搜索功能增强
- [ ] 标签系统
- [ ] 云同步
- [ ] 导出功能

## 📄 许可证

MIT
