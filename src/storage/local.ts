import type { LocalGame } from '../engine/types';

const DB_NAME = 'goban';
const DB_VERSION = 1;
const STORE_NAME = 'games';

let dbInstance: IDBDatabase | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (dbInstance) {
    return Promise.resolve(dbInstance);
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      reject(new Error('Failed to open database'));
    };

    request.onsuccess = () => {
      dbInstance = request.result;
      resolve(request.result);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
        store.createIndex('isShared', 'isShared', { unique: false });
      }
    };
  });
}

export async function saveGame(game: LocalGame): Promise<void> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    const request = store.put(game);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(new Error('Failed to save game'));
  });
}

export async function loadGame(id: string): Promise<LocalGame | null> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);

    const request = store.get(id);

    request.onsuccess = () => resolve(request.result ?? null);
    request.onerror = () => reject(new Error('Failed to load game'));
  });
}

export async function loadGames(): Promise<LocalGame[]> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('createdAt');

    const request = index.getAll();

    request.onsuccess = () => {
      const games = request.result as LocalGame[];
      resolve(games.reverse());
    };
    request.onerror = () => reject(new Error('Failed to load games'));
  });
}

export async function deleteGame(id: string): Promise<void> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(new Error('Failed to delete game'));
  });
}

export async function updateGameShareStatus(
  id: string,
  shareId: string,
  ownerToken: string
): Promise<void> {
  const game = await loadGame(id);
  if (!game) {
    throw new Error('Game not found');
  }

  game.isShared = true;
  game.shareId = shareId;
  game.ownerToken = ownerToken;
  game.updatedAt = new Date().toISOString();

  await saveGame(game);
}
