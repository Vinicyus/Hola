import { emptyProgress, Progress } from '../learning/practice';
import { versions } from './backup';

export function openDatabase(name = 'hola'): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('state');
      request.result.createObjectStore('attempts', { autoIncrement: true });
    };
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Database blocked'));
  });
}
export function load(db: IDBDatabase): Promise<{ progress: Progress; revision: number }> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['state', 'attempts']);
    const snapshot = tx.objectStore('state').get('current');
    const history = tx.objectStore('attempts').getAll();
    tx.onabort = () => reject(tx.error);
    tx.oncomplete = () => {
      const row = snapshot.result;
      if (!row && !history.result.length) {
        resolve({ progress: emptyProgress(), revision: 0 });
        return;
      }
      if (
        row?.version !== versions.version ||
        row.catalog !== versions.catalog ||
        row.policy !== versions.policy ||
        row.count !== history.result.length ||
        !Number.isSafeInteger(row.revision)
      ) {
        reject(new Error('Unexpected schema'));
        return;
      }
      resolve({ progress: { ...row.progress, attempts: history.result }, revision: row.revision });
    };
  });
}
// The snapshot and appended grading events commit together. Compare the revision
// inside the transaction so an old tab cannot overwrite a newer session.
export function write(
  db: IDBDatabase,
  p: Progress,
  revision: number,
  replace = false,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['state', 'attempts'], 'readwrite');
    const state = tx.objectStore('state');
    const history = tx.objectStore('attempts');
    const request = state.get('current');
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error('Save conflict'));
    request.onsuccess = () => {
      const row = request.result;
      const { attempts, ...progress } = p;
      const start = replace ? 0 : (row?.count ?? 0);
      if ((row?.revision ?? 0) !== revision || attempts.length < start) {
        tx.abort();
        return;
      }
      if (replace) history.clear();
      for (let i = start; i < attempts.length; i++) history.add(attempts[i]);
      state.put(
        { ...versions, progress, revision: revision + 1, count: attempts.length },
        'current',
      );
    };
  });
}
