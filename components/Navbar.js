import { signOut } from 'firebase/auth';
import { useRouter } from 'next/router';
import { auth } from '../lib/firebase';
import Link from 'next/link';
import useUserStore from '../src/store/useUserStore'; // <- Tambah ini

export default function Navbar() {
  const router = useRouter();
  const clearUser = useUserStore((state) => state.clearUser); // <- Ambil dari store

  const handleLogout = async () => {
    try {
      await signOut(auth);
      clearUser(); // <- Hapus user dari Zustand store
      router.push('/login');
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-3 sticky-top">
      <Link href="/" className="navbar-brand">MyApp</Link>
      <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
        <span className="navbar-toggler-icon"></span>
      </button>
      <div className="collapse navbar-collapse" id="navbarNav">
        <ul className="navbar-nav ms-auto">
          <li className="nav-item">
            <Link href="/dashboard" className="nav-link active">Dashboard</Link>
          </li>
          <li className="nav-item">
            <button className="nav-link btn btn-link" onClick={handleLogout}>
              Logout
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}
