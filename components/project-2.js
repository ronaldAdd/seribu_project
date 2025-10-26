import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { auth } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

export default function DownloadsPage() {
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [start, setStart] = useState(1);
  const [limit, setLimit] = useState(5);
  const [totalFiles, setTotalFiles] = useState(0);

  const router = useRouter();

  // Dummy data
  const allFiles = [
    {
      id: 1,
      name: 'export-a.zip',
      deskripsi:'File excel',
      size: '2 GB',
      uploadedAt: '2025-04-25',
      downloadUrl: 'https://drive.google.com/file/d/1uFOcOoqAy_DBWw6I59eoO62UXd37a-Kk/view?usp=sharing',
    },
    {
      id: 2,
      name: 'export-ab-ac-ad.zip',
      deskripsi:'File excel',
      size: '38 MB',
      uploadedAt: '2025-04-25',
      downloadUrl: 'https://drive.google.com/file/d/1ThIYUX2M3dHlQf0pYccjZgCS77TpU6i7/view?usp=sharing',
    },
    {
      id: 3,
      name: 'export-b.zip',
      deskripsi:'File excel',
      size: '482 MB',
      uploadedAt: '2025-04-25',
      downloadUrl: 'https://drive.google.com/file/d/1X_ghaBf1vqLrn4KgJPrybnkGWyMMcOM7/view?usp=sharing',
    },

  ];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.push('/login');
      } else {
        setUser(user);
        loadFiles();
      }
    });

    return () => unsubscribe();
  }, [router]);

  const loadFiles = () => {
    setLoading(true);
    setError('');

    setTimeout(() => {
      const startIndex = (start - 1) * limit;
      const paginated = allFiles.slice(startIndex, startIndex + limit);
      setFiles(paginated);
      setTotalFiles(allFiles.length);
      setLoading(false);
    }, 500); // Simulasi loading
  };

  useEffect(() => {
    if (user) {
      loadFiles();
    }
  }, [start, limit]);

  const totalPages = Math.ceil(totalFiles / limit);

  return (
    <div className="container mt-5">
      <h2>Daftar File untuk Diunduh</h2>

      {error && <div className="alert alert-danger">{error}</div>}

      {files.length > 0 ? (
        <>
          <div className="table-responsive mt-3">
            <table className="table table-striped table-bordered">
              <thead className="table-dark">
                <tr>
                  <th>#</th>
                  <th>Nama File</th>
                  <th>Deskripsi</th>
                  <th>Ukuran</th>
                  <th>Tanggal Upload</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {files.map((file, index) => (
                  <tr key={file.id}>
                    <td>{(start - 1) * limit + index + 1}</td>
                    <td>{file.name}</td>
                    <td>{file.deskripsi}</td>
                    <td>{file.size}</td>
                    <td>{file.uploadedAt}</td>
                    <td>
                      <a
                        href={file.downloadUrl}
                        className="btn btn-primary btn-sm"
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Download
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="d-flex justify-content-between align-items-center mt-4">
            <button
              className="btn btn-secondary"
              onClick={() => setStart(Math.max(1, start - 1))}
              disabled={start === 1 || loading}
            >
              Previous
            </button>
            <span>
              Halaman {start} dari {totalPages}
            </span>
            <button
              className="btn btn-secondary"
              onClick={() => {
                if (start < totalPages) setStart(start + 1);
              }}
              disabled={start >= totalPages || loading}
            >
              Next
            </button>
          </div>
        </>
      ) : (
        !loading && <p className="mt-3">Tidak ada file yang tersedia.</p>
      )}
    </div>
  );
}
