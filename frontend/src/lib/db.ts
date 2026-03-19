import type { Todo } from '../types/todo'

const DB_NAME = 'todo-app';
const DB_VERSION = 1;
const STORE_NAME = 'todos';

let db: IDBDatabase | null = null;

export function openDB() {
    return new Promise<void>((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        
        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            }
        };
        
        request.onsuccess = (event) => {
            db = (event.target as IDBOpenDBRequest).result;
            resolve();
        };

        request.onerror = (event) => {
            reject((event.target as IDBOpenDBRequest).error);
        }
    });
}

export function getTareasLocales(): Promise<Todo[]> {
    return new Promise<Todo[]>((resolve, reject) => {
        if (!db) {
            reject(new Error('Base de datos no abierta'));
            return;
        }
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();
        
        request.onsuccess = (event) => resolve((event.target as IDBRequest).result);
        request.onerror = (event) => reject((event.target as IDBRequest).error);
    });
}


export function guardarTareasLocales(tareas: Todo[]) {
    return new Promise<void>((resolve, reject) => {
        if (!db) {
            reject(new Error('Base de datos no abierta'));
            return;
        }
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        store.clear(); // Limpiar tareas anteriores
        tareas.forEach(tarea => store.put(tarea)); // Guardar nuevas tareas
        
        transaction.oncomplete = () => resolve();
        transaction.onerror = (event) => reject((event.target as IDBTransaction).error);
    });
}

export function guardarTareaLocal(tarea: Todo) {
    return new Promise<void>((resolve, reject) => {
        if (!db) {
            reject(new Error('Base de datos no abierta'));
            return;
        }
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        store.put(tarea);
        
        transaction.oncomplete = () => resolve();
        transaction.onerror = (event) => reject((event.target as IDBTransaction).error);
    });
}

export function borrarTareaLocal(id: string) {
    return new Promise<void>((resolve, reject) => {
        if (!db) {
            reject(new Error('Base de datos no abierta'));
            return;
        }
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        store.delete(id);
        
        transaction.oncomplete = () => resolve();
        transaction.onerror = (event) => reject((event.target as IDBTransaction).error);
    });
}