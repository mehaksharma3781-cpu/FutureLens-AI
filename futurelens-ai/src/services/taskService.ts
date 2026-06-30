import { db, isFirebaseConfigured, auth } from './firebase';
import { collection, doc, deleteDoc, getDocs, query, where, setDoc } from 'firebase/firestore';
import { storageService, handleFirestoreError, OperationType } from './storageService';
import { Task } from '../types';

export const taskService = {
  async getTasks(userId: string): Promise<Task[]> {
    if (isFirebaseConfigured && db && auth?.currentUser && auth.currentUser.uid === userId) {
      try {
        const q = query(collection(db, 'tasks'), where('userId', '==', userId));
        const querySnapshot = await getDocs(q);
        const tasks: Task[] = [];
        querySnapshot.forEach((docSnap) => {
          tasks.push({ id: docSnap.id, ...docSnap.data() } as Task);
        });
        
        if (tasks.length > 0) {
          // Cache to local storage
          storageService.saveTasks(tasks);
          return tasks;
        } else {
          // No tasks in Firestore. Seed with default sample tasks updated with their userId
          const defaultTasks = storageService.getTasks();
          const seeded = defaultTasks.map(t => ({
            ...t,
            userId,
            id: t.id.startsWith('t') ? t.id : 'task_' + Math.random().toString(36).substring(2, 11),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }));
          for (const item of seeded) {
            const docRef = doc(db, 'tasks', item.id);
            await setDoc(docRef, item, { merge: true });
          }
          storageService.saveTasks(seeded);
          return seeded;
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'tasks');
      }
    }
    return storageService.getTasks();
  },

  async saveTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> & { id?: string; createdAt?: string }): Promise<Task> {
    const isNew = !task.id;
    const now = new Date().toISOString();
    const id = task.id || 'task_' + Math.random().toString(36).substring(2, 11);
    const currentUserId = auth?.currentUser?.uid || 'demo-user';
    
    const newTask: Task = {
      ...task,
      userId: currentUserId,
      id,
      createdAt: isNew ? now : task.createdAt || now,
      updatedAt: now
    } as Task;

    // Save to local storage first for snappy UI and robust fallback
    const localTasks = storageService.getTasks();
    if (isNew) {
      localTasks.push(newTask);
    } else {
      const idx = localTasks.findIndex(t => t.id === id);
      if (idx !== -1) {
        localTasks[idx] = newTask;
      } else {
        localTasks.push(newTask);
      }
    }
    storageService.saveTasks(localTasks);

    // Sync to Firestore if available
    if (isFirebaseConfigured && db && auth?.currentUser) {
      try {
        const docRef = doc(db, 'tasks', id);
        await setDoc(docRef, newTask, { merge: true });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `tasks/${id}`);
      }
    }

    return newTask;
  },

  async deleteTask(id: string): Promise<void> {
    // Delete in local storage
    const localTasks = storageService.getTasks().filter(t => t.id !== id);
    storageService.saveTasks(localTasks);

    // Delete in Firestore if available
    if (isFirebaseConfigured && db && auth?.currentUser) {
      try {
        await deleteDoc(doc(db, 'tasks', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `tasks/${id}`);
      }
    }
  }
};
