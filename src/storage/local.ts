import { StorageData } from '../types';

const STORAGE_VERSION = 1;

export function saveToLocalStorage<T>(key: string, data: T): void {
    try {
        const storageData: StorageData<T> = {
            version: STORAGE_VERSION,
            updatedAt: new Date().toISOString(),
            data
        };
        localStorage.setItem(key, JSON.stringify(storageData));
    } catch (error) {
        console.error(`Error saving to localStorage for key "${key}":`, error);
    }
}

export function loadFromLocalStorage<T>(key: string, defaultValue: T): T {
    try {
        const item = localStorage.getItem(key);
        if (!item) return defaultValue;
        
        const parsed = JSON.parse(item) as StorageData<T>;
        
        // Basic validation of versioned storage format
        if (parsed && typeof parsed === 'object' && 'version' in parsed && 'data' in parsed) {
            return parsed.data;
        }
        
        return defaultValue;
    } catch (error) {
        console.error(`Error loading from localStorage for key "${key}":`, error);
        return defaultValue;
    }
}

export function removeFromLocalStorage(key: string): void {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.error(`Error removing from localStorage for key "${key}":`, error);
    }
}

export function clearLocalStorage(): void {
    try {
        localStorage.clear();
    } catch (error) {
        console.error('Error clearing localStorage:', error);
    }
}
