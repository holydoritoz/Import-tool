import localforage from 'localforage';

export interface Repository<T> {
  list(): Promise<T[]>;
  get(id: string): Promise<T | null>;
  upsert(item: T): Promise<T>;
  remove(id: string): Promise<boolean>;
  bulkImport(items: T[]): Promise<T[]>;
  export(): Promise<T[]>;
  clear(): Promise<void>;
}

export abstract class LocalForageRepository<T> implements Repository<T> {
  protected store: LocalForage;
  protected abstract getKey(item: T): string;

  constructor(storeName: string) {
    this.store = localforage.createInstance({
      name: 'import-costs',
      storeName,
    });
  }

  async list(): Promise<T[]> {
    const items: T[] = [];
    await this.store.iterate((value: T) => {
      items.push(value);
    });
    return items;
  }

  async get(id: string): Promise<T | null> {
    return await this.store.getItem(id);
  }

  async upsert(item: T): Promise<T> {
    const key = this.getKey(item);
    await this.store.setItem(key, item);
    return item;
  }

  async remove(id: string): Promise<boolean> {
    await this.store.removeItem(id);
    return true;
  }

  async bulkImport(items: T[]): Promise<T[]> {
    const promises = items.map(item => this.upsert(item));
    return await Promise.all(promises);
  }

  async export(): Promise<T[]> {
    return await this.list();
  }

  async clear(): Promise<void> {
    await this.store.clear();
  }
}
