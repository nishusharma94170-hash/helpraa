import { collection, doc, getDocs, setDoc, updateDoc, getDoc } from 'firebase/firestore';
import { db, auth } from './firebase';

const STORAGE_KEYS = {
  USERS: 'users',
  MECHANICS: 'mechanics',
  BOOKINGS: 'bookings'
};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: any;
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const getUsers = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, STORAGE_KEYS.USERS));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, STORAGE_KEYS.USERS);
  }
};

export const saveUsers = async (users) => {
  // Batch updates are better but for simplicity we'll do individual ones or a server sync
  // Since useUser usually gives the whole array, we might want to sync carefully.
  // However, the rule is usually one-user-per-doc.
  // I'll implement a sync-all function for now but really we should do doc-level.
  try {
    for (const user of users) {
      if (user.id) {
        await setDoc(doc(db, STORAGE_KEYS.USERS, user.id), user);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, STORAGE_KEYS.USERS);
  }
};

export const getMechanics = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, STORAGE_KEYS.MECHANICS));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, STORAGE_KEYS.MECHANICS);
  }
};

export const getBookings = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, STORAGE_KEYS.BOOKINGS));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, STORAGE_KEYS.BOOKINGS);
  }
};

export const saveBookings = async (bookings) => {
  try {
    for (const booking of bookings) {
      if (booking.id) {
        await setDoc(doc(db, STORAGE_KEYS.BOOKINGS, booking.id), booking);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, STORAGE_KEYS.BOOKINGS);
  }
};
