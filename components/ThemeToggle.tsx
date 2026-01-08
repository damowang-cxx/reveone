'use client';

/**
 * 主题切换组件
 * 支持切换浅色/深色主题，可扩展为更多主题
 */

import { useState, useEffect } from 'react';
import { getThemeManager, Theme, themes } from '@/lib/themes';

export default function ThemeToggle() {
  const [currentTheme, setCurrentTheme] = useState<Theme | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const themeManager = getThemeManager();
    setCurrentTheme(themeManager.getTheme());

    const unsubscribe = themeManager.subscribe((theme) => {
      setCurrentTheme(theme);
    });

    return unsubscribe;
  }, []);

  const handleThemeChange = (theme: Theme) => {
    const themeManager = getThemeManager();
    themeManager.setTheme(theme);
    setIsOpen(false);
  };

  if (!currentTheme) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 text-sm font-medium text-[var(--notion-text)] hover:bg-[var(--notion-hover)] rounded-lg transition-all duration-200 flex items-center gap-2"
        title="切换主题"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
        <span>{currentTheme.displayName}</span>
        <svg className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-52 bg-[var(--notion-bg)] border border-[var(--notion-border)] rounded-lg shadow-xl z-20 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
            {themes.map((theme) => (
              <button
                key={theme.name}
                onClick={() => handleThemeChange(theme)}
                className={`w-full px-4 py-2.5 text-left text-sm hover:bg-[var(--notion-hover)] transition-all duration-200 flex items-center justify-between ${
                  currentTheme.name === theme.name
                    ? 'bg-[var(--notion-selected)] font-semibold'
                    : ''
                }`}
              >
                <span>{theme.displayName}</span>
                {currentTheme.name === theme.name && (
                  <svg className="w-4 h-4 text-[var(--notion-blue)]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
