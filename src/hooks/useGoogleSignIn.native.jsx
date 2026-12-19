import { useEffect } from 'react';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from '../config/firebase';
import { ERROR_MESSAGES } from '../config/constants';

WebBrowser.maybeCompleteAuthSession();

export default function useGoogleSignIn({ onError }) {
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      const credential = GoogleAuthProvider.credential(id_token);
      signInWithCredential(auth, credential).catch(() =>
        onError(ERROR_MESSAGES.LOGIN_FAILED)
      );
    } else if (response?.type === 'error') {
      onError(ERROR_MESSAGES.LOGIN_FAILED);
    }
  }, [response]);

  const signIn = async () => {
    await promptAsync();
  };

  return { signIn, ready: Boolean(request) };
}