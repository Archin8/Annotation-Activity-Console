import localforage from "localforage";
import { Task } from "@/types/task";

const CACHE_KEY = "tasks_cache_v1";

export interface CachedTasksData {
  items: Task[];
  cachedAt: number;
}

// Configure localforage instance
const cacheStore = localforage.createInstance({
  name: "annotation-console-cache",
  storeName: "tasks",
});

/**
 * Retrieves the cached task list and metadata from IndexedDB
 */
export async function getCachedTasks(): Promise<CachedTasksData | null> {
  try {
    return await cacheStore.getItem<CachedTasksData>(CACHE_KEY);
  } catch (error) {
    console.error("[Cache] Failed to read from IndexedDB:", error);
    return null;
  }
}

/**
 * Caches the provided task list in IndexedDB
 */
export async function setCachedTasks(items: Task[]): Promise<void> {
  try {
    const data: CachedTasksData = {
      items,
      cachedAt: Date.now(),
    };
    await cacheStore.setItem(CACHE_KEY, data);
  } catch (error) {
    console.error("[Cache] Failed to write to IndexedDB:", error);
  }
}

/**
 * Clears the cached task list from IndexedDB
 */
export async function clearCachedTasks(): Promise<void> {
  try {
    await cacheStore.removeItem(CACHE_KEY);
  } catch (error) {
    console.error("[Cache] Failed to clear IndexedDB:", error);
  }
}
