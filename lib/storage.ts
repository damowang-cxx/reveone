/**
 * 本地存储系统
 * 使用 IndexedDB 存储笔记数据，支持后续扩展为云同步
 */

import { v4 as uuidv4 } from 'uuid';

export interface Note {
  id: string;
  title: string;
  content: any; // BlockNote 的 JSON 格式
  createdAt: number;
  updatedAt: number;
  tags?: string[];
  isPinned?: boolean;
  parentId?: string | null; // 父笔记 ID，支持嵌套
}

const DB_NAME = 'notes-db';
const DB_VERSION = 2; // 升级版本以支持 parentId
const STORE_NAME = 'notes';

class StorageService {
  private db: IDBDatabase | null = null;
  private initPromise: Promise<void> | null = null;

  // 初始化数据库
  private async init(): Promise<void> {
    if (this.db) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        reject(new Error('Failed to open database'));
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        const oldVersion = event.oldVersion;
        
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          // 创建新的对象存储
          const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          objectStore.createIndex('createdAt', 'createdAt', { unique: false });
          objectStore.createIndex('updatedAt', 'updatedAt', { unique: false });
          objectStore.createIndex('title', 'title', { unique: false });
          objectStore.createIndex('parentId', 'parentId', { unique: false });
        } else if (oldVersion < 2) {
          // 升级现有数据库，添加 parentId 索引
          const transaction = (event.target as IDBOpenDBRequest).transaction;
          const objectStore = transaction!.objectStore(STORE_NAME);
          if (!objectStore.indexNames.contains('parentId')) {
            objectStore.createIndex('parentId', 'parentId', { unique: false });
          }
        }
      };
    });

    return this.initPromise;
  }

  // 确保数据库已初始化
  private async ensureInit(): Promise<void> {
    await this.init();
  }

  // 创建笔记
  async createNote(title: string = '未命名笔记', content?: any, parentId?: string | null): Promise<Note> {
    await this.ensureInit();
    
    const note: Note = {
      id: uuidv4(),
      title,
      content: content || null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tags: [],
      isPinned: false,
      parentId: parentId || null,
    };

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.add(note);

      request.onsuccess = () => resolve(note);
      request.onerror = () => reject(new Error('Failed to create note'));
    });
  }

  // 获取所有笔记
  async getAllNotes(): Promise<Note[]> {
    await this.ensureInit();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const notes = request.result as Note[];
        // 按更新时间倒序排列
        notes.sort((a, b) => b.updatedAt - a.updatedAt);
        resolve(notes);
      };

      request.onerror = () => reject(new Error('Failed to get notes'));
    });
  }

  // 获取根笔记（没有父笔记的笔记）
  async getRootNotes(): Promise<Note[]> {
    const allNotes = await this.getAllNotes();
    return allNotes.filter(note => !note.parentId);
  }

  // 获取子笔记
  async getChildNotes(parentId: string): Promise<Note[]> {
    const allNotes = await this.getAllNotes();
    return allNotes.filter(note => note.parentId === parentId);
  }

  // 根据 ID 获取笔记
  async getNoteById(id: string): Promise<Note | null> {
    await this.ensureInit();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => {
        resolve(request.result || null);
      };

      request.onerror = () => reject(new Error('Failed to get note'));
    });
  }

  // 更新笔记
  async updateNote(id: string, updates: Partial<Note>): Promise<Note> {
    await this.ensureInit();

    return new Promise(async (resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      // 先获取现有笔记
      const existingNote = await this.getNoteById(id);
      if (!existingNote) {
        reject(new Error('Note not found'));
        return;
      }

      const updatedNote: Note = {
        ...existingNote,
        ...updates,
        updatedAt: Date.now(),
      };

      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(updatedNote);

      request.onsuccess = () => resolve(updatedNote);
      request.onerror = () => reject(new Error('Failed to update note'));
    });
  }

  // 删除笔记
  async deleteNote(id: string): Promise<void> {
    await this.ensureInit();

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('Failed to delete note'));
    });
  }

  // 搜索笔记
  async searchNotes(query: string): Promise<Note[]> {
    const allNotes = await this.getAllNotes();
    const lowerQuery = query.toLowerCase();
    
    return allNotes.filter(note => 
      note.title.toLowerCase().includes(lowerQuery) ||
      JSON.stringify(note.content).toLowerCase().includes(lowerQuery)
    );
  }
}

// 单例存储服务
let storageInstance: StorageService | null = null;

export function getStorageService(): StorageService {
  if (typeof window === 'undefined') {
    throw new Error('StorageService can only be used in browser environment');
  }
  
  if (!storageInstance) {
    storageInstance = new StorageService();
  }
  return storageInstance;
}
