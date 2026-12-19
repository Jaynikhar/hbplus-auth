import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  getDocs,
  collection,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { ROLES } from '../config/constants';

/**
 * Loads the user's profile from Firestore.
 * If this is their first login, creates it with the default role "user".
 */
export async function getOrCreateUserProfile(firebaseUser) {
  const userRef = doc(db, 'users', firebaseUser.uid);
  const snapshot = await getDoc(userRef);

  if (snapshot.exists()) {
    await updateDoc(userRef, { lastLoginAt: serverTimestamp() });
    return snapshot.data();
  }

  const newProfile = {
    uid: firebaseUser.uid,
    name: firebaseUser.displayName || '',
    email: firebaseUser.email,
    photoURL: firebaseUser.photoURL || '',
    role: ROLES.USER,
    createdAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
  };

  await setDoc(userRef, newProfile);
  return newProfile;
}

/** Admin only: returns every user (Firestore rules enforce this too). */
export async function getAllUsers() {
  const snapshot = await getDocs(collection(db, 'users'));
  return snapshot.docs.map((item) => item.data());
}