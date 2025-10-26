import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { auth } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function SearchKapal() {
  const [namaKapal, setNamaKapal] = useState('');
  const [length, setLength] = useState('10');
  const [start, setStart] = useState('1');
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [totalFiltered, setTotalFiltered] = useState(0); // jumlah data hasil filter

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

  const handleSubmit = async (e = null) => {
    if (e) e.preventDefault();

    if (!namaKapal) {
      setError('Nama kapal wajib diisi');
      return;
    }

    setLoading(true);
    setError('');
    setResults([]);

    try {
      const response = await fetch('/api/sribu', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nama_kapal: namaKapal,
          length,
          start,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setResults(Array.isArray(data.data) ? data.data : []);
        setTotalFiltered(parseInt(data.recordsFiltered || 0));
      } else {
        setError(data.message || 'Terjadi kesalahan saat mengambil data kapal');
      }
    } catch (error) {
      setError('Gagal menghubungi server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (namaKapal) {
      handleSubmit();
    }
  }, [start]);

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(results);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'DataKapal');
    XLSX.writeFile(workbook, 'DataKapal.xlsx');
  };

  const totalPages = Math.ceil(totalFiltered / parseInt(length));

  return (
    <div className="container mt-5">
      <h2>Pencarian Data Kapal</h2>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="namaKapal" className="form-label">Nama Kapal</label>
          <input
            type="text"
            className="form-control"
            id="namaKapal"
            value={namaKapal}
            onChange={(e) => setNamaKapal(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="length" className="form-label">Limit</label>
          <input
            type="number"
            className="form-control"
            id="length"
            value={length}
            onChange={(e) => setLength(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {results.length > 0 && (
        <>
          <div className="mt-4">
            <div className="d-flex justify-content-between mb-2">
              <h5>Hasil Pencarian:</h5>
              <button className="btn btn-success btn-sm" onClick={exportToExcel}>Export Excel</button>
            </div>
            <div className="d-flex justify-content-between align-items-center mt-3">
              <button
                className="btn btn-secondary"
                onClick={() => {
                  const prev = Math.max(1, parseInt(start) - 1);
                  setStart(prev.toString());
                }}
                disabled={parseInt(start) === 1 || loading}
              >
                Previous
              </button>

              <span>
                Halaman {start} dari {totalPages || 1}
              </span>

              <button
                className="btn btn-primary"
                onClick={() => {
                  const next = parseInt(start) + 1;
                  if (next <= totalPages) {
                    setStart(next.toString());
                  }
                }}
                disabled={parseInt(start) >= totalPages || loading}
              >
                Next
              </button>
            </div>


            <div className="table-responsive">
              <table className="table table-bordered table-striped">
                <thead className="table-dark">
                  <tr>
                    {Object.keys(results[0]).map((key) => (
                      <th key={key}>{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((kapal, index) => (
                    <tr key={index}>
                      {Object.keys(kapal).map((key) => (
                        <td key={key}>{kapal[key] || '-'}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        </>
      )}
    </div>
  );
}
