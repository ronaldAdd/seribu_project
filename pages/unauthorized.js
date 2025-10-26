import Link from 'next/link';

export default function Unauthorized() {
  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div className="text-center">
        <h1 className="display-4 text-danger">403</h1>
        <h3 className="mb-3">Akses Ditolak</h3>
        <p className="mb-4">Anda tidak memiliki izin untuk mengakses halaman ini.</p>
        <Link href="/dashboard" className="btn btn-primary">
          Kembali ke Dashboard
        </Link>
      </div>
    </div>
  );
}
