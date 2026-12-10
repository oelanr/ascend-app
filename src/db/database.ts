import Dexie, { type Table } from 'dexie';

export interface AppSetting {
  key: string;
  value: unknown;
}

export class AscendDatabase extends Dexie {
  appSettings!: Table<AppSetting, string>;

  constructor() {
    super('ascend-db');
    this.version(1).stores({
      appSettings: 'key',
    });
  }
}

export const db = new AscendDatabase();
