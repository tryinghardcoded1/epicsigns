import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  CartItem,
  QuoteRequestRecord,
  SavedDesignRecord,
  UploadedAssetRecord,
} from '../types';

/**
 * Local IndexedDB repository designed behind clean async methods so future
 * Firebase Firestore / Cloud Storage integration can replace it seamlessly.
 */
interface EpicSignsDB extends DBSchema {
  designs: {
    key: string;
    value: SavedDesignRecord;
    indexes: { 'by-updated': string };
  };
  assets: {
    key: string;
    value: UploadedAssetRecord;
    indexes: { 'by-created': string };
  };
  cart: {
    key: string;
    value: CartItem;
  };
  quotes: {
    key: string;
    value: QuoteRequestRecord;
    indexes: { 'by-created': string };
  };
}

const DB_NAME = 'epic-signs-studio-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<EpicSignsDB>> | null = null;

function getDB(): Promise<IDBPDatabase<EpicSignsDB>> {
  if (!dbPromise) {
    dbPromise = openDB<EpicSignsDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('designs')) {
          const store = db.createObjectStore('designs', { keyPath: 'id' });
          store.createIndex('by-updated', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('assets')) {
          const store = db.createObjectStore('assets', { keyPath: 'id' });
          store.createIndex('by-created', 'createdAt');
        }
        if (!db.objectStoreNames.contains('cart')) {
          db.createObjectStore('cart', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('quotes')) {
          const store = db.createObjectStore('quotes', { keyPath: 'id' });
          store.createIndex('by-created', 'createdAt');
        }
      },
    });
  }
  return dbPromise;
}

// ─── Saved Designs ─────────────────────────────────────────────────────
export async function saveDesign(record: SavedDesignRecord): Promise<void> {
  const db = await getDB();
  await db.put('designs', record);
}

export async function listSavedDesigns(): Promise<SavedDesignRecord[]> {
  const db = await getDB();
  const items = await db.getAll('designs');
  return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getSavedDesign(id: string): Promise<SavedDesignRecord | undefined> {
  const db = await getDB();
  return db.get('designs', id);
}

export async function deleteSavedDesign(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('designs', id);
}

// ─── Uploaded Image Assets (stored as base64 dataURL, never blob URLs) ─
export async function saveUploadedAsset(asset: UploadedAssetRecord): Promise<void> {
  const db = await getDB();
  await db.put('assets', asset);
}

export async function listUploadedAssets(): Promise<UploadedAssetRecord[]> {
  const db = await getDB();
  const items = await db.getAll('assets');
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function deleteUploadedAsset(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('assets', id);
}

// ─── Shopping Cart ─────────────────────────────────────────────────────
export async function loadCartItems(): Promise<CartItem[]> {
  const db = await getDB();
  const items = await db.getAll('cart');
  return items.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}

export async function putCartItem(item: CartItem): Promise<void> {
  const db = await getDB();
  await db.put('cart', item);
}

export async function removeCartItem(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('cart', id);
}

export async function clearCartStore(): Promise<void> {
  const db = await getDB();
  await db.clear('cart');
}

// ─── Local Demonstration Quotes ────────────────────────────────────────
export async function saveQuoteRecord(quote: QuoteRequestRecord): Promise<void> {
  const db = await getDB();
  await db.put('quotes', quote);
}

export async function listQuoteRecords(): Promise<QuoteRequestRecord[]> {
  const db = await getDB();
  const items = await db.getAll('quotes');
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// ─── Lightweight LocalStorage Preferences ──────────────────────────────
const PREFS_KEY = 'epic-signs-preferences-v1';

export interface UserPreferences {
  showSafeGuides: boolean;
  lastActiveProductId: string;
  installPromptDismissed: boolean;
}

const DEFAULT_PREFS: UserPreferences = {
  showSafeGuides: true,
  lastActiveProductId: 'premium-single-sided-banner',
  installPromptDismissed: false,
};

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePreferences(partial: Partial<UserPreferences>): void {
  try {
    const merged = { ...loadPreferences(), ...partial };
    localStorage.setItem(PREFS_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota / privacy mode failures gracefully
  }
}
