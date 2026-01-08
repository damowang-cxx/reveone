/**
 * 可扩展的主题系统
 * 支持动态切换主题，方便后续添加新主题
 */

export interface Theme {
  name: string;
  displayName: string;
  colors: {
    bg: string;
    sidebarBg: string;
    text: string;
    textSecondary: string;
    border: string;
    hover: string;
    selected: string;
    blue: string;
    blueHover: string;
  };
}

// 默认 Notion 风格主题
export const notionLightTheme: Theme = {
  name: 'notion-light',
  displayName: 'Notion 浅色',
  colors: {
    bg: '#ffffff',
    sidebarBg: '#f7f6f3',
    text: '#37352f',
    textSecondary: '#787774',
    border: '#e9e9e7',
    hover: '#f1f1ef',
    selected: '#e9e9e7',
    blue: '#2383e2',
    blueHover: '#1a6bc7',
  },
};

export const notionDarkTheme: Theme = {
  name: 'notion-dark',
  displayName: 'Notion 深色',
  colors: {
    bg: '#1e1e1e',
    sidebarBg: '#2e2e2e',
    text: '#ffffff',
    textSecondary: '#a0a0a0',
    border: '#3e3e3e',
    hover: '#2e2e2e',
    selected: '#3e3e3e',
    blue: '#4a9eff',
    blueHover: '#6bb0ff',
  },
};

// 赛博朋克风格主题
export const cyberpunkTheme: Theme = {
  name: 'cyberpunk',
  displayName: '赛博朋克',
  colors: {
    bg: '#0a0a1a', // 深蓝黑色背景
    sidebarBg: '#1a1a2e', // 稍亮的深色侧边栏
    text: '#e0e0ff', // 淡紫色文本
    textSecondary: '#00d9ff', // 霓虹青色次要文本
    border: '#00ffff', // 霓虹青色边框
    hover: '#1a1a3e', // 深紫色悬停
    selected: '#2a2a4e', // 深紫色选中
    blue: '#00ffff', // 霓虹青色主色
    blueHover: '#00e6ff', // 亮青色悬停
  },
};

// 所有可用主题
export const themes: Theme[] = [
  notionLightTheme,
  notionDarkTheme,
  cyberpunkTheme,
];

// 主题管理器
export class ThemeManager {
  private currentTheme: Theme;
  private listeners: Set<(theme: Theme) => void> = new Set();

  constructor(initialTheme: Theme = notionLightTheme) {
    this.currentTheme = initialTheme;
    this.loadThemeFromStorage();
  }

  // 从本地存储加载主题
  private loadThemeFromStorage() {
    if (typeof window === 'undefined') return;
    
    const savedTheme = localStorage.getItem('app-theme');
    if (savedTheme) {
      const theme = themes.find(t => t.name === savedTheme);
      if (theme) {
        this.currentTheme = theme;
        this.applyTheme(theme);
      }
    } else {
      // 根据系统偏好设置默认主题
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.currentTheme = prefersDark ? notionDarkTheme : notionLightTheme;
      this.applyTheme(this.currentTheme);
    }
  }

  // 应用主题到 DOM
  private applyTheme(theme: Theme) {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;
    root.style.setProperty('--notion-bg', theme.colors.bg);
    root.style.setProperty('--notion-sidebar-bg', theme.colors.sidebarBg);
    root.style.setProperty('--notion-text', theme.colors.text);
    root.style.setProperty('--notion-text-secondary', theme.colors.textSecondary);
    root.style.setProperty('--notion-border', theme.colors.border);
    root.style.setProperty('--notion-hover', theme.colors.hover);
    root.style.setProperty('--notion-selected', theme.colors.selected);
    root.style.setProperty('--notion-blue', theme.colors.blue);
    root.style.setProperty('--notion-blue-hover', theme.colors.blueHover);
    
    // 设置主题标识，用于特殊样式
    root.setAttribute('data-theme', theme.name);
  }

  // 设置主题
  setTheme(theme: Theme) {
    this.currentTheme = theme;
    this.applyTheme(theme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('app-theme', theme.name);
    }
    this.notifyListeners();
  }

  // 获取当前主题
  getTheme(): Theme {
    return this.currentTheme;
  }

  // 切换主题
  toggleTheme() {
    const isDark = this.currentTheme.name === 'notion-dark';
    this.setTheme(isDark ? notionLightTheme : notionDarkTheme);
  }

  // 订阅主题变化
  subscribe(listener: (theme: Theme) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.currentTheme));
  }
}

// 单例主题管理器
let themeManagerInstance: ThemeManager | null = null;

export function getThemeManager(): ThemeManager {
  if (typeof window === 'undefined') {
    // SSR 时返回一个临时实例
    return new ThemeManager();
  }
  
  if (!themeManagerInstance) {
    themeManagerInstance = new ThemeManager();
  }
  return themeManagerInstance;
}
