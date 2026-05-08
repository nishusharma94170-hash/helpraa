import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, signOut, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, collection, onSnapshot, query, where, setDoc, getDocs, updateDoc, or } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/storage';

interface User {
  username: string;
  email: string;
  role: string;
  uid: string;
}

interface Mechanic {
  id: string;
  name: string;
  rating: number;
  distance: string;
  specialty: string;
  experience: string;
  image: string;
  avatar?: string;
  phone: string;
  lat?: number;
  lng?: number;
  availability?: string;
  email?: string;
}

interface BookingInfo {
  id: string;
  mechanic: Mechanic;
  mechanicId?: string;
  problem: string;
  location: string;
  lat: number;
  lng: number;
  timestamp: number;
  userEmail?: string;
  userId?: string;
  status?: string;
}

interface UserContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<any>;
  signup: (email: string, password: string, username: string, role: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  bookings: BookingInfo[];
  mechanics: Mechanic[];
  addBooking: (booking: BookingInfo) => Promise<void>;
  removeBooking: (id: string) => Promise<void>;
  loading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [mockSession, setMockSession] = useState<User | null>(null);
  const [bookings, setBookings] = useState<BookingInfo[]>([]);
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen for auth state changes
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Fetch user profile from Firestore
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data() as any;
            const role = firebaseUser.email?.toLowerCase() === 'badsahilpmj@gmail.com' ? 'admin' : userData.role;
            
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email || '',
              username: userData.username,
              role: role
            });
          } else {
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email || '',
              username: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              role: firebaseUser.email?.toLowerCase() === 'badsahilpmj@gmail.com' ? 'admin' : 'user'
            });
          }
        } catch (error) {
          console.error("Auth sync error:", error);
        }
      } else if (mockSession) {
        // Keep the mock user session active
        setUser(mockSession);
      } else {
        setUser(null);
        setBookings([]);
      }
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
    };
  }, []);

  // Sync mechanics independently of user auth
  useEffect(() => {
    // Fetch mechanics - available to everyone
    const unsubscribeMechanics = onSnapshot(collection(db, 'mechanics'), async (snapshot) => {
      const mechanicsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Mechanic[];
      
      // Seed some initial mechanics if database is empty 
      if (mechanicsList.length === 0) {
        const seeds = [
          {
            name: 'Alex Rivera',
            rating: 4.9,
            distance: '1.2 km',
            specialty: 'Car',
            experience: '8 years',
            phone: '+1 234 567 8901',
            image: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80',
            availability: 'available',
            email: 'alex@helpra.com'
          },
          {
            name: 'Sarah Chen',
            rating: 4.8,
            distance: '2.5 km',
            specialty: 'Bike',
            experience: '5 years',
            phone: '+1 234 567 8902',
            image: 'https://images.unsplash.com/photo-1594744803329-a584af1cae02?auto=format&fit=crop&w=200&q=80',
            availability: 'available',
            email: 'sarah@helpra.com'
          },
          {
            name: 'Mike Johnson',
            rating: 4.7,
            distance: '0.8 km',
            specialty: 'General',
            experience: '12 years',
            phone: '+1 234 567 8903',
            image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
            availability: 'available',
            email: 'mike@helpra.com'
          }
        ];
        
        for (const seed of seeds) {
          const newDoc = doc(collection(db, 'mechanics'));
          await setDoc(newDoc, seed);
        }
      }
      
      setMechanics(mechanicsList);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'mechanics');
    });

    return () => unsubscribeMechanics();
  }, []);

  // Sync bookings when user changes
  useEffect(() => {
    if (!user) {
      setBookings([]);
      return;
    }

    let q;
    if (user.role === 'admin') {
      q = query(collection(db, 'bookings'));
    } else if (user.role === 'mechanic') {
      // Mechanics see bookings assigned to them OR bookings they created
      q = query(
        collection(db, 'bookings'), 
        or(where('mechanicId', '==', user.uid), where('userId', '==', user.uid))
      );
    } else {
      q = query(collection(db, 'bookings'), where('userId', '==', user.uid));
    }

    const unsubscribeBookings = onSnapshot(q, (snapshot) => {
      const bookingsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BookingInfo[];
      setBookings(bookingsList);
    }, (error) => {
      console.error("Bookings survey error:", error);
      handleFirestoreError(error, OperationType.GET, 'bookings');
    });

    return () => {
      unsubscribeBookings();
    };
  }, [user]);

  const login = async (identifier: string, password: string) => {
    let email = identifier;
    let foundUserByUsername = null;
    
    // If it doesn't look like an email, assume it's a username and find the email
    if (!identifier.includes('@')) {
      try {
        const mapDoc = await getDoc(doc(db, 'username_map', identifier.toLowerCase()));
        if (mapDoc.exists()) {
          email = mapDoc.data().email;
          // Removing the getDoc(db, 'users', ...) call here because it fails 
          // before the user is actually signed in (permission restricted)
        }
      } catch (error: any) {
        console.error("Username map resolution error:", error);
      }
    }

    try {
      // 1. Try real Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data() as any;
        if (email.toLowerCase() === 'badsahilpmj@gmail.com') data.role = 'admin';
        return data;
      }
      return null;
    } catch (authError: any) {
      console.error("UserContext: Auth error during login:", authError);
      
      // Handle network request failed specifically
      if (authError.code === 'auth/network-request-failed') {
        throw new Error('A network error occurred. This often happens if cross-site tracking is blocked or your connection is unstable. Please try opening the app in a new tab or check your firewall/adblocker settings.');
      }

      // 2. Mock Fallback for Prototype: If Auth fails (except for network), check if admin created the user in Firestore
      console.log("Auth failed, checking Firestore fallback for:", email);
      
      const q = query(collection(db, 'users'), where('email', '==', email));
      const querySnap = await getDocs(q);
      
      const firestoreUser = !querySnap.empty ? querySnap.docs[0].data() : foundUserByUsername;

      if (firestoreUser && firestoreUser.password === password) {
          const userData = {
            uid: firestoreUser.uid || firestoreUser.id,
            email: firestoreUser.email,
            username: firestoreUser.username,
            role: firestoreUser.role
          };
          setMockSession(userData);
          setUser(userData);
          return userData;
      }
      
      // If no fallback works, re-throw the original auth error
      throw authError;
    }
  };

  const signup = async (email: string, password: string, username: string, role: string, phone: string = '') => {
    try {
      console.log("UserContext: Starting signup for", email);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      console.log("UserContext: Auth account created, setting up profile...");
      await createProfile(firebaseUser.uid, email, username, role, phone);
    } catch (error: any) {
      console.error("UserContext: Signup error:", error);
      if (error.code === 'auth/email-already-in-use') {
        // Try to "recover/reactivate" if Firestore profile is missing
        try {
          const userCredential = await signInWithEmailAndPassword(auth, email, password);
          const firebaseUser = userCredential.user;
          
          // Check if profile exists
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (!userDoc.exists()) {
            console.log("UserContext: Account exists in Auth but not Firestore. Reactivating...");
            await createProfile(firebaseUser.uid, email, username, role, phone);
          } else {
            console.log("UserContext: Profile already exists.");
            throw error;
          }
        } catch (signInError: any) {
          console.error("UserContext: Reactivation sign-in failed:", signInError);
          throw error;
        }
      } else {
        throw error;
      }
    }
  };

  const createProfile = async (uid: string, email: string, username: string, role: string, phone: string = '') => {
    try {
      // 1. Create user profile in Firestore
      console.log("UserContext: Creating users doc for:", uid);
      await setDoc(doc(db, 'users', uid), {
        uid,
        username,
        email,
        role,
        phone,
        createdAt: new Date().toISOString()
      }).catch(e => {
        handleFirestoreError(e, OperationType.WRITE, `users/${uid}`);
      });

      // 2. Create username mapping for login
      console.log("UserContext: Creating username_map doc for:", username);
      await setDoc(doc(db, 'username_map', username.toLowerCase()), {
        email,
        uid: uid
      }).catch(e => {
        handleFirestoreError(e, OperationType.WRITE, `username_map/${username.toLowerCase()}`);
      });

      // 3. If role is mechanic, also create a basic mechanic profile
      if (role === 'mechanic') {
        console.log("UserContext: Creating mechanics doc for:", uid);
        await setDoc(doc(db, 'mechanics', uid), {
          id: uid,
          name: username,
          specialty: 'General',
          experience: 'New',
          phone: phone,
          rating: 5,
          availability: 'available',
          email: email,
          image: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=200&q=80',
          distance: 'Recently Joined'
        }).catch(e => {
          handleFirestoreError(e, OperationType.WRITE, `mechanics/${uid}`);
        });
      }
      console.log("UserContext: Profile creation complete.");
    } catch (error: any) {
      console.error("UserContext: createProfile failed:", error);
      throw error;
    }
  };

  const logout = async () => {
    setMockSession(null);
    setUser(null);
    await signOut(auth);
  };

  const addBooking = async (bookingData: BookingInfo) => {
    if (!user) return;
    
    const newBookingRef = doc(collection(db, 'bookings'));
    const newBooking = {
      ...bookingData,
      id: newBookingRef.id,
      userId: user.uid,
      userEmail: user.email,
      mechanicId: bookingData.mechanic.id || bookingData.mechanicId,
      status: 'pending',
      timestamp: Date.now()
    };

    try {
      await setDoc(newBookingRef, newBooking);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `bookings/${newBookingRef.id}`);
    }
  };

  const removeBooking = async (id: string) => {
    console.log("UserContext: Attempting to cancel booking:", id);
    const bookingRef = doc(db, 'bookings', id);
    try {
      // Use updateDoc for targeted update, more reliable with security rules
      await updateDoc(bookingRef, { status: 'cancelled' });
      console.log("UserContext: Booking cancelled successfully:", id);
    } catch (error) {
      console.error("UserContext: Error cancelling booking:", error);
      handleFirestoreError(error, OperationType.WRITE, `bookings/${id}`);
    }
  };

  return (
    <UserContext.Provider value={{ 
      user, 
      login, 
      signup,
      logout, 
      isAuthenticated: !!user,
      bookings,
      mechanics,
      addBooking,
      removeBooking,
      loading
    }}>
      {!loading && children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
