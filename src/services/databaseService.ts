import { Message, User, Conversation, AnalyticsData, PaymentData } from '../types';

export interface DatabaseConfig {
  name: string;
  version: number;
  stores: StoreConfig[];
}

export interface StoreConfig {
  name: string;
  keyPath: string;
  indexes?: IndexConfig[];
}

export interface IndexConfig {
  name: string;
  keyPath: string;
  options?: IDBIndexParameters;
}

export interface SyncOperation {
  id: string;
  type: 'create' | 'update' | 'delete';
  store: string;
  data: any;
  timestamp: Date;
  synced: boolean;
}

export class DatabaseService {
  private db: IDBDatabase | null = null;
  private config: DatabaseConfig;
  private syncQueue: SyncOperation[] = [];
  private isOnline: boolean = navigator.onLine;

  constructor() {
    this.config = {
      name: 'ai-chatbot-db',
      version: 1,
      stores: [
        {
          name: 'conversations',
          keyPath: 'id',
          indexes: [
            { name: 'userId', keyPath: 'userId' },
            { name: 'timestamp', keyPath: 'timestamp' },
            { name: 'title', keyPath: 'title' }
          ]
        },
        {
          name: 'messages',
          keyPath: 'id',
          indexes: [
            { name: 'conversationId', keyPath: 'conversationId' },
            { name: 'timestamp', keyPath: 'timestamp' },
            { name: 'sender', keyPath: 'sender' }
          ]
        },
        {
          name: 'users',
          keyPath: 'id',
          indexes: [
            { name: 'email', keyPath: 'email' },
            { name: 'subscription', keyPath: 'subscription' }
          ]
        },
        {
          name: 'analytics',
          keyPath: 'id',
          indexes: [
            { name: 'userId', keyPath: 'userId' },
            { name: 'timestamp', keyPath: 'timestamp' },
            { name: 'type', keyPath: 'type' }
          ]
        },
        {
          name: 'payments',
          keyPath: 'id',
          indexes: [
            { name: 'userId', keyPath: 'userId' },
            { name: 'timestamp', keyPath: 'timestamp' },
            { name: 'status', keyPath: 'status' }
          ]
        },
        {
          name: 'sync_queue',
          keyPath: 'id',
          indexes: [
            { name: 'timestamp', keyPath: 'timestamp' },
            { name: 'synced', keyPath: 'synced' }
          ]
        },
        {
          name: 'offline_messages',
          keyPath: 'id',
          indexes: [
            { name: 'timestamp', keyPath: 'timestamp' },
            { name: 'synced', keyPath: 'synced' }
          ]
        }
      ]
    };

    this.init();
    this.setupOnlineOfflineListeners();
  }

  private async init(): Promise<void> {
    try {
      this.db = await this.openDatabase();
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Failed to initialize database:', error);
    }
  }

  private openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.config.name, this.config.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        this.createStores(db);
      };
    });
  }

  private createStores(db: IDBDatabase): void {
    this.config.stores.forEach(storeConfig => {
      if (!db.objectStoreNames.contains(storeConfig.name)) {
        const store = db.createObjectStore(storeConfig.name, { keyPath: storeConfig.keyPath });
        
        storeConfig.indexes?.forEach(indexConfig => {
          store.createIndex(indexConfig.name, indexConfig.keyPath, indexConfig.options);
        });
      }
    });
  }

  private setupOnlineOfflineListeners(): void {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.syncOfflineData();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
    });
  }

  // Conversation methods
  async saveConversation(conversation: Conversation): Promise<void> {
    await this.addToSyncQueue('conversations', 'create', conversation);
    await this.put('conversations', conversation);
  }

  async getConversation(id: string): Promise<Conversation | null> {
    return await this.get('conversations', id);
  }

  async getConversations(userId: string): Promise<Conversation[]> {
    return await this.getAllByIndex('conversations', 'userId', userId);
  }

  async updateConversation(conversation: Conversation): Promise<void> {
    await this.addToSyncQueue('conversations', 'update', conversation);
    await this.put('conversations', conversation);
  }

  async deleteConversation(id: string): Promise<void> {
    await this.addToSyncQueue('conversations', 'delete', { id });
    await this.delete('conversations', id);
  }

  // Message methods
  async saveMessage(message: Message): Promise<void> {
    await this.addToSyncQueue('messages', 'create', message);
    await this.put('messages', message);
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    return await this.getAllByIndex('messages', 'conversationId', conversationId);
  }

  async getMessage(id: string): Promise<Message | null> {
    return await this.get('messages', id);
  }

  async updateMessage(message: Message): Promise<void> {
    await this.addToSyncQueue('messages', 'update', message);
    await this.put('messages', message);
  }

  async deleteMessage(id: string): Promise<void> {
    await this.addToSyncQueue('messages', 'delete', { id });
    await this.delete('messages', id);
  }

  // User methods
  async saveUser(user: User): Promise<void> {
    await this.addToSyncQueue('users', 'create', user);
    await this.put('users', user);
  }

  async getUser(id: string): Promise<User | null> {
    return await this.get('users', id);
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const users = await this.getAllByIndex('users', 'email', email);
    return users.length > 0 ? users[0] : null;
  }

  async updateUser(user: User): Promise<void> {
    await this.addToSyncQueue('users', 'update', user);
    await this.put('users', user);
  }

  // Analytics methods
  async saveAnalytics(analytics: AnalyticsData): Promise<void> {
    await this.addToSyncQueue('analytics', 'create', analytics);
    await this.put('analytics', analytics);
  }

  async getAnalytics(userId: string, type?: string): Promise<AnalyticsData[]> {
    if (type) {
      return await this.getAllByIndex('analytics', 'type', type);
    }
    return await this.getAllByIndex('analytics', 'userId', userId);
  }

  // Payment methods
  async savePayment(payment: PaymentData): Promise<void> {
    await this.addToSyncQueue('payments', 'create', payment);
    await this.put('payments', payment);
  }

  async getPayments(userId: string): Promise<PaymentData[]> {
    return await this.getAllByIndex('payments', 'userId', userId);
  }

  // Offline message methods
  async saveOfflineMessage(message: Message): Promise<void> {
    await this.put('offline_messages', {
      ...message,
      synced: false,
      timestamp: new Date()
    });
  }

  async getOfflineMessages(): Promise<Message[]> {
    return await this.getAllByIndex('offline_messages', 'synced', false);
  }

  async markOfflineMessageSynced(id: string): Promise<void> {
    const message = await this.get('offline_messages', id);
    if (message) {
      message.synced = true;
      await this.put('offline_messages', message);
    }
  }

  // Generic database operations
  private async put(storeName: string, data: any): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  private async get(storeName: string, key: string): Promise<any> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(key);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  private async getAll(storeName: string): Promise<any[]> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  private async getAllByIndex(storeName: string, indexName: string, value: any): Promise<any[]> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const index = store.index(indexName);
      const request = index.getAll(value);

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  private async delete(storeName: string, key: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(key);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Sync queue management
  private async addToSyncQueue(store: string, type: 'create' | 'update' | 'delete', data: any): Promise<void> {
    const operation: SyncOperation = {
      id: this.generateId(),
      type,
      store,
      data,
      timestamp: new Date(),
      synced: false
    };

    await this.put('sync_queue', operation);
    this.syncQueue.push(operation);
  }

  async syncOfflineData(): Promise<void> {
    if (!this.isOnline) return;

    try {
      const unsyncedOperations = await this.getAllByIndex('sync_queue', 'synced', false);
      
      for (const operation of unsyncedOperations) {
        try {
          await this.syncOperation(operation);
          operation.synced = true;
          await this.put('sync_queue', operation);
        } catch (error) {
          console.error('Failed to sync operation:', operation, error);
        }
      }

      // Sync offline messages
      const offlineMessages = await this.getOfflineMessages();
      for (const message of offlineMessages) {
        try {
          await this.syncOfflineMessage(message);
          await this.markOfflineMessageSynced(message.id);
        } catch (error) {
          console.error('Failed to sync offline message:', message, error);
        }
      }
    } catch (error) {
      console.error('Error syncing offline data:', error);
    }
  }

  private async syncOperation(operation: SyncOperation): Promise<void> {
    const endpoint = `/api/${operation.store}`;
    
    switch (operation.type) {
      case 'create':
        await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(operation.data)
        });
        break;
      case 'update':
        await fetch(`${endpoint}/${operation.data.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(operation.data)
        });
        break;
      case 'delete':
        await fetch(`${endpoint}/${operation.data.id}`, {
          method: 'DELETE'
        });
        break;
    }
  }

  private async syncOfflineMessage(message: Message): Promise<void> {
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message)
    });
  }

  // Database maintenance
  async clearDatabase(): Promise<void> {
    if (!this.db) return;

    const storeNames = Array.from(this.db.objectStoreNames);
    
    for (const storeName of storeNames) {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      await new Promise<void>((resolve, reject) => {
        const request = store.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    }
  }

  async getDatabaseSize(): Promise<number> {
    if (!this.db) return 0;

    let totalSize = 0;
    const storeNames = Array.from(this.db.objectStoreNames);
    
    for (const storeName of storeNames) {
      const transaction = this.db!.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const count = await new Promise<number>((resolve, reject) => {
        const request = store.count();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      totalSize += count;
    }
    
    return totalSize;
  }

  async exportData(): Promise<any> {
    const data: any = {};
    const storeNames = Array.from(this.db?.objectStoreNames || []);
    
    for (const storeName of storeNames) {
      data[storeName] = await this.getAll(storeName);
    }
    
    return data;
  }

  async importData(data: any): Promise<void> {
    for (const [storeName, items] of Object.entries(data)) {
      for (const item of items as any[]) {
        await this.put(storeName, item);
      }
    }
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
} 