import Link from 'next/link';

export default function Sidebar() {
  return (
    <div className="bg-light p-3 vh-100">
      <h5>Menu</h5>
      <ul className="nav flex-column">
        <li className="nav-item">
          <Link href="/dashboard" className="nav-link">Dashboard</Link>
        </li>
      </ul>
    </div>
  );
}
