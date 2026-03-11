export interface IStorage {
  // Standalone calculator, no persistence needed right now.
}

export class MemStorage implements IStorage {
}

export const storage = new MemStorage();
