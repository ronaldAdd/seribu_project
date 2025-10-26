import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';
import { getFreshToken } from './getFreshToken'; // 🔥 tambahkan ini
import useUserStore from '../src/store/useUserStore'; // Import Zustand store

export function withRoleProtection(Component, allowedRoles) {
  return function ProtectedPage(props) {
    const router = useRouter();
    const [authorized, setAuthorized] = useState(false);
    const userProfile = useUserStore((state) => state.user); // Ambil user dari Zustand

    
    useEffect(() => {
      const checkAccess = async () => {
        // Cek jika tidak ada user di Zustand
        if (!userProfile) {
          router.push('/login');
          return;
        }

        try {
          let token = Cookies.get('__session');

          let res = await fetch('/api/verify-token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token }),
          });

          // ✅ Kalau token expired, refresh dari Firebase
          if (res.status === 401) {
            token = await getFreshToken();
            Cookies.set('__session', token); // Update cookie-nya

            res = await fetch('/api/verify-token', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ token }),
            });
          }

          const data = await res.json();

          if (res.ok && allowedRoles.includes(data.role)) {
            setAuthorized(true);
          } else {
            router.push('/unauthorized');
          }
        } catch (err) {
          console.error('Gagal verifikasi role:', err);
          router.push('/unauthorized');
        }
      };

      checkAccess();
    }, [userProfile, router]); // Add `userProfile` as a dependency

    return authorized ? <Component {...props} /> : null;
  };
}
