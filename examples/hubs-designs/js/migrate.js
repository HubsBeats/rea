// Carries saved work over from the app's old name, Pixelpad. Designs, brand
// kits, uploads and the last editor link were stored under "pixelpad:" keys;
// they now live under "hubs-designs:". This runs once, before any module
// reads storage, and moves each old key to its new name. A key that already
// has a new copy is just removed, so nothing is stored twice.

const OLD = "pixelpad:";
const NEW = "hubs-designs:";

function migrate(storage) {
  try {
    const keys = [];
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key && key.startsWith(OLD)) keys.push(key);
    }
    for (const key of keys) {
      const target = NEW + key.slice(OLD.length);
      const value = storage.getItem(key);
      storage.removeItem(key);
      if (storage.getItem(target) === null) storage.setItem(target, value);
    }
  } catch {
    // Storage unavailable: nothing to carry over.
  }
}

migrate(globalThis.localStorage);
migrate(globalThis.sessionStorage);
