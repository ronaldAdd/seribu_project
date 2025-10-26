// components/TokenRefresher.js
import { useEffect } from 'react';
import { getAuth, onIdTokenChanged } from 'firebase/auth';
import {app} from '../lib/firebase'; // Firebase App sudah diinisialisasi

export default function TokenRefresher() {
  useEffect(() => {

    const auth = getAuth(app);

    // Dengarkan perubahan token (login/logout atau refresh otomatis Firebase)
    const unsubscribe = onIdTokenChanged(auth, async (user) => {
      if (user) {
        const token = await user.getIdToken();
        document.cookie = `__session=${token}; path=/; max-age=3600; Secure; SameSite=Lax`;
      } else {
        document.cookie = `__session=; path=/; max-age=0; Secure; SameSite=Lax`;
      }
    });

    // Optional: paksa refresh token tiap 10 menit
    const interval = setInterval(async () => {
      const user = auth.currentUser;
      if (user) {
        const token = await user.getIdToken(true); // force refresh
        document.cookie = `__session=${token}; path=/; max-age=3600; Secure; SameSite=Strict`;
        
      }
    }, 10 * 60 * 1000); // 10 menit

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  return null; // Tidak perlu render apa-apa
}
