import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { auth } from '../lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import Link from 'next/link';

// Sidebar component
const Sidebar = ({ onLogout }) => {
  return (
    <div className="sidebar bg-dark text-white p-3" style={{ minHeight: '100vh', width: '250px' }}>
      <h4 className="mb-4">Dashboard Menu</h4>
      <ul className="list-unstyled">
        <li className="mb-2">
          <Link href="/dashboard">
            <button className="btn btn-outline-light w-100">Dashboard Overview</button>
          </Link>
        </li>
        <li className="mb-2">
          <Link href="/test-mysql">
            <button className="btn btn-outline-light w-100">Test MySQL</button>
          </Link>
        </li>
        <li className="mb-2">
          <Link href="/products/new">
            <button className="btn btn-outline-light w-100">Products</button>
          </Link>
        </li>
        {/* Add Suppliers link */}
        <li className="mb-2">
          <Link href="/suppliers">
            <button className="btn btn-outline-light w-100">Suppliers</button>
          </Link>
        </li>
        {/* Add Customers link */}
        <li className="mb-2">
          <Link href="/customers">
            <button className="btn btn-outline-light w-100">Customers</button>
          </Link>
        </li>
        {/* Add Purchase Order link */}
        <li className="mb-2">
          <Link href="/purchases/new">
            <button className="btn btn-outline-light w-100">Purchases</button>
          </Link>
        </li>        
        {/* Add Sale Order link */}
        <li className="mb-2">
          <Link href="/sales/new">
            <button className="btn btn-outline-light w-100">Sales</button>
          </Link>
        </li>        
        <li>
          <button className="btn btn-danger w-100 mt-4" onClick={onLogout}>
            Logout
          </button>
        </li>
      </ul>
    </div>
  );
};

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.push('/login');
      } else {
        setUser(user);
      }
    });
    return unsubscribe;
  }, [router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <div className="d-flex flex-column flex-md-row">
      {/* Sidebar */}
      <Sidebar onLogout={handleLogout} />

      {/* Main Content */}
      <div className="flex-grow-1 p-4">
        <h2>Welcome, {user ? user.email : 'Loading...'}</h2>

        {/* Widget area */}
        <div className="row mt-5">
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="card-title">Widget 1</h5>
                <p className="card-text">Some quick info or metric.</p>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="card-title">Widget 2</h5>
                <p className="card-text">Another useful dashboard widget.</p>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="card-title">Widget 3</h5>
                <p className="card-text">Perhaps recent activity or stats.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
