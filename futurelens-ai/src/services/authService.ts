import { auth, isFirebaseConfigured, db } from './firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { storageService } from './storageService';
import { AppLanguage } from '../types';

export const authService = {
  isConfigured(): boolean {
    return isFirebaseConfigured;
  },

  async login(email: string, passwordString: string) {
    if (isFirebaseConfigured && auth && db) {
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, passwordString);
        
        // Fetch or create user profile from Firestore
        const userDocRef = doc(db, 'users', userCredential.user.uid);
        const userDoc = await getDoc(userDocRef);
        let displayName = userCredential.user.displayName || email.split('@')[0];
        let language = storageService.getLanguage();
        
        if (userDoc.exists()) {
          const profile = userDoc.data();
          displayName = profile.displayName || displayName;
          language = (profile.language || language) as AppLanguage;
          // Sync language preference locally
          storageService.saveLanguage(language);
        } else {
          // Create document if not exists
          const newProfile = {
            uid: userCredential.user.uid,
            email: userCredential.user.email || email,
            displayName,
            language,
            createdAt: new Date().toISOString()
          };
          await setDoc(userDocRef, newProfile);
        }

        return {
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName,
          language
        };
      } catch (error: any) {
        throw new Error(error.message || "Failed to log in via Firebase.");
      }
    } else {
      // Offline Demo Mode
      const existingUser = storageService.getUser();
      if (existingUser && existingUser.email === email) {
        return { uid: 'demo-user', ...existingUser };
      } else {
        // Create user automatically to make it easy for demoing
        const displayName = email.split('@')[0];
        const formattedName = displayName.charAt(0).toUpperCase() + displayName.slice(1);
        const newUser = { 
          email, 
          displayName: formattedName, 
          language: 'English' as AppLanguage 
        };
        storageService.saveUser(newUser);
        return { uid: 'demo-user', ...newUser };
      }
    }
  },

  async signup(fullName: string, email: string, passwordString: string) {
    if (isFirebaseConfigured && auth && db) {
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, passwordString);
        if (userCredential.user) {
          await updateProfile(userCredential.user, {
            displayName: fullName
          });
          
          // Store user profile in Firestore
          const userProfile = {
            uid: userCredential.user.uid,
            email: userCredential.user.email || email,
            displayName: fullName,
            language: storageService.getLanguage(),
            createdAt: new Date().toISOString()
          };
          await setDoc(doc(db, 'users', userCredential.user.uid), userProfile);
        }
        return { 
          uid: userCredential.user.uid, 
          email: userCredential.user.email, 
          displayName: fullName,
          language: storageService.getLanguage()
        };
      } catch (error: any) {
        throw new Error(error.message || "Failed to sign up via Firebase.");
      }
    } else {
      // Offline Demo Mode
      const newUser = { 
        email, 
        displayName: fullName, 
        language: 'English' as AppLanguage 
      };
      storageService.saveUser(newUser);
      return { uid: 'demo-user', ...newUser };
    }
  },

  async forgotPassword(email: string): Promise<void> {
    if (isFirebaseConfigured && auth) {
      try {
        await sendPasswordResetEmail(auth, email);
      } catch (error: any) {
        throw new Error(error.message || "Failed to send password reset email.");
      }
    } else {
      throw new Error("Password reset is only supported when Firebase is configured.");
    }
  },

  async logout() {
    if (isFirebaseConfigured && auth) {
      try {
        await firebaseSignOut(auth);
      } catch (error: any) {
        console.error("Firebase logout error:", error);
      }
    }
    // Always clear the local user as well for complete fallback logout
    storageService.saveUser(null);
  },

  getCurrentUser() {
    if (isFirebaseConfigured && auth && auth.currentUser) {
      const fbUser = auth.currentUser;
      return {
        uid: fbUser.uid,
        email: fbUser.email || '',
        displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
        language: storageService.getLanguage()
      };
    } else {
      const user = storageService.getUser();
      if (user) {
        return { uid: 'demo-user', ...user };
      }
      return null;
    }
  },

  subscribeToAuthChanges(callback: (user: any) => void) {
    if (isFirebaseConfigured && auth) {
      return onAuthStateChanged(auth, async (user) => {
        if (user) {
          // Fetch display name and language preferences from Firestore profile
          let displayName = user.displayName || user.email?.split('@')[0] || 'User';
          let language = storageService.getLanguage();
          
          if (db) {
            try {
              const userDoc = await getDoc(doc(db, 'users', user.uid));
              if (userDoc.exists()) {
                const profile = userDoc.data();
                displayName = profile.displayName || displayName;
                language = (profile.language || language) as AppLanguage;
              }
            } catch (e) {
              console.warn("Could not read user profile on auth change:", e);
            }
          }

          callback({
            uid: user.uid,
            email: user.email || '',
            displayName,
            language
          });
        } else {
          // If Firebase says logged out, check if we have a local storage user for local mode
          const localUser = storageService.getUser();
          if (localUser) {
            callback({ uid: 'demo-user', ...localUser });
          } else {
            callback(null);
          }
        }
      });
    } else {
      // In offline/local mode, read directly from storage service
      const localUser = storageService.getUser();
      if (localUser) {
        callback({ uid: 'demo-user', ...localUser });
      } else {
        callback(null);
      }
      // return a dummy unsubscribe function
      return () => {};
    }
  }
};
