import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../config/firebase';
import { ERROR_MESSAGES } from '../config/constants';

export default function useGoogleSignIn({ onError }) {
  const signIn = async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Google sign-in error:', error.code, error.message);
      if (error.code === 'auth/popup-closed-by-user') {
        onError(ERROR_MESSAGES.POPUP_CLOSED);
      } else {
        onError(ERROR_MESSAGES.LOGIN_FAILED);
      }
    }
  };

  return { signIn, ready: true };
}