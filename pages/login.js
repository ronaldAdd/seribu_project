import { useState } from 'react';
import { auth } from '../lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useRouter } from 'next/router';
import useUserStore from '../src/store/useUserStore'; // <- Import store

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();
  const setUser = useUserStore((state) => state.setUser); // <- Ambil setter

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      // Login ke Firebase
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Dapatkan ID token Firebase
      const idToken = await user.getIdToken();

      // Simpan token ke cookie
      document.cookie = `__session=${idToken}; path=/; max-age=86400; Secure; SameSite=Strict`; // 1 day expiration

      // Simpan user ke Zustand
      setUser({
        uid: user.uid,
        email: user.email,
        token: idToken,
      });

      // Redirect ke halaman dashboard setelah berhasil login
      router.push('/dashboard');
    } catch (err) {
      setError('Login gagal! Periksa email dan password Anda.');
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div className="card shadow p-4" style={{ width: '100%', maxWidth: '400px' }}>
        <h3 className="text-center mb-4">Login</h3>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email</label>
            <input
              type="email"
              id="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              required
            />
          </div>
          <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              type="password"
              id="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary w-100">Login</button>
        </form>
      </div>
    </div>
  );
}
