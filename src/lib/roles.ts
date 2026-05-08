import { getUsers, saveUsers, getMechanics, getBookings, saveBookings } from './storage';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './storage';

/**
 * Updates the status of a specific booking in Firestore
 * @param {string} bookingId 
 * @param {string} status - 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled'
 */
export const updateBookingStatus = async (bookingId, status) => {
  const bookingRef = doc(db, 'bookings', bookingId);
  try {
    await updateDoc(bookingRef, { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
  }
};

export const acceptBooking = async (bookingId) => {
  await updateBookingStatus(bookingId, 'accepted');
};

export const rejectBooking = async (bookingId) => {
  await updateBookingStatus(bookingId, 'rejected');
};

export const viewUsers = async () => {
  return await getUsers();
};

export const viewMechanics = async () => {
  return await getMechanics();
};

export const hasRole = (user, role) => {
  return user && user.role === role;
};
