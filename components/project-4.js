// pages/cafes.js
import { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";


export default function CafesPage() {
  const [cafes, setCafes] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [start, setStart] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [allData, setAllData] = useState([]);

  useEffect(() => {
    loadData();
  }, [start, limit]);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/data-all.json");
      const data = await res.json();
      setAllData(data);
      const startIndex = (start - 1) * limit;
      const paginated = data.slice(startIndex, startIndex + limit);
      setCafes(paginated);
      setTotal(data.length);
    } catch (err) {
      setError("Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(total / limit);

  // ======================================================
  // EXPORT TO EXCEL
  // ======================================================
  const exportToExcel = () => {
    const exportData = allData.map((cafe) => ({
      id: cafe.id,
      name: cafe.name,
      rating: cafe.rating,
      reviews: cafe.reviews,
      category: cafe.category,
      link: cafe.link,
      lat: cafe.lat,
      lon: cafe.lon,
      alamat_google: cafe.alamat_google,
      range_harga: cafe.range_harga,
      dilaporkan_oleh: cafe.dilaporkan_oleh,
      phone_number: cafe.phone_number,
      image_url: cafe.image_url,
      reviews_detail: cafe.reviews_detail
        ? cafe.reviews_detail
            .map(
              (r) => `${r.nama} (${r.rating}, ${r.tanggal}): ${r.isi}`
            )
            .join("\n\n")
        : "-",
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);

    // Style: top align + wrap text
    const range = XLSX.utils.decode_range(ws["!ref"]);
    for (let R = range.s.r; R <= range.e.r; ++R) {
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
        if (!ws[cellAddress]) continue;
        if (!ws[cellAddress].s) ws[cellAddress].s = {};
        ws[cellAddress].s.alignment = { vertical: "top", wrapText: true };
      }
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Cafe Bandung");

    // auto column width
    const colWidths = Object.keys(exportData[0]).map((key) => ({
      wch: Math.max(key.length + 2, 25),
    }));
    ws["!cols"] = colWidths;

    const excelBuffer = XLSX.write(wb, {
      bookType: "xlsx",
      type: "array",
      cellStyles: true,
    });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "daftar-cafe-bandung.xlsx");
  };

  // ======================================================
  // EXPORT TO PDF
  // ======================================================
const exportToPDF = () => {
  const doc = new jsPDF("l", "pt", "a3"); // landscape
  doc.text("Daftar Cafe Bandung", 40, 40);

  const tableData = allData.map((cafe) => [
    cafe.id,
    cafe.name,
    cafe.rating,
    cafe.reviews,
    cafe.category,
    cafe.alamat_google,
    cafe.range_harga,
    cafe.phone_number,
    cafe.lat,
    cafe.lon,
    cafe.dilaporkan_oleh,
    cafe.link,
    cafe.image_url,
    cafe.reviews_detail
      ? cafe.reviews_detail
          .map(
            (r) => `${r.nama} (${r.rating}, ${r.tanggal}): ${r.isi}`
          )
          .join("\n\n")
      : "-",
  ]);

  autoTable(doc, {
    startY: 60,
    head: [
      [
        "ID",
        "Nama",
        "Rating",
        "Reviews",
        "Kategori",
        "Alamat Google",
        "Range Harga",
        "Telepon",
        "Lat",
        "Lon",
        "Dilaporkan Oleh",
        "Link",
        "Gambar",
        "Reviews Detail",
      ],
    ],
    body: tableData,
    styles: {
      fontSize: 7,
      cellPadding: 3,
      valign: "top",
    },
    headStyles: {
      fillColor: [41, 128, 185],
      textColor: 255,
      halign: "center",
    },
    columnStyles: {
      14: { cellWidth: 260 },
    },
    theme: "striped",
  });

  doc.save("daftar-cafe-bandung.pdf");
};


  // ======================================================
  // RENDER UI
  // ======================================================
  return (
    <div className="container mt-5">
      <h2>Daftar Cafe Bandung</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <div className="d-flex gap-2">
          <button className="btn btn-success" onClick={exportToExcel}>
            📁 Export ke Excel
          </button>
          {/* <button className="btn btn-danger" onClick={exportToPDF}>
            📄 Export ke PDF
          </button> */}
        </div>
        <span>
          Total: <strong>{total}</strong> data
        </span>
      </div>

      {loading ? (
        <p>Memuat data...</p>
      ) : cafes.length > 0 ? (
        <>
          <div
            className="table-responsive mt-3"
            style={{ overflowX: "auto", maxWidth: "100%" }}
          >
            <table className="table table-striped table-bordered align-middle">
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Nama</th>
                  <th>Rating</th>
                  <th>Reviews</th>
                  <th>Kategori</th>
                  <th>Alamat Google</th>
                  <th>Range Harga</th>
                  <th>Dilaporkan Oleh</th>
                  <th>Telepon</th>
                  <th>Latitude</th>
                  <th>Longitude</th>
                  <th>Link</th>
                  <th>Gambar</th>
                  <th>Ulasan Detail</th>
                </tr>
              </thead>
              <tbody>
                {cafes.map((cafe) => (
                  <tr key={cafe.id}>
                    <td>{cafe.id}</td>
                    <td>{cafe.name}</td>
                    <td>{cafe.rating}</td>
                    <td>{cafe.reviews}</td>
                    <td style={{ minWidth: "200px", whiteSpace: "pre-wrap" }}>
                      {cafe.category}
                    </td>
                    <td style={{ minWidth: "250px" }}>{cafe.alamat_google}</td>
                    <td>{cafe.range_harga}</td>
                    <td>{cafe.dilaporkan_oleh}</td>
                    <td>{cafe.phone_number || "-"}</td>
                    <td>{cafe.lat}</td>
                    <td>{cafe.lon}</td>
                    <td>
                      <a
                        href={cafe.link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Buka Maps
                      </a>
                    </td>
                    <td>
                      {cafe.image_url ? (
                        <img
                          src={cafe.image_url}
                          alt={cafe.name}
                          width="80"
                          style={{ borderRadius: "8px" }}
                        />
                      ) : (
                        "-"
                      )}
                    </td>
                    <td
                      style={{
                        whiteSpace: "pre-wrap",
                        minWidth: "400px",
                        maxWidth: "600px",
                      }}
                    >
                      {cafe.reviews_detail && cafe.reviews_detail.length > 0 ? (
                        cafe.reviews_detail.map((r, i) => (
                          <div key={i} style={{ marginBottom: "10px" }}>
                            <strong>{r.nama}</strong> ({r.rating})<br />
                            <small>{r.tanggal}</small>
                            <div>{r.isi}</div>
                            {i < cafe.reviews_detail.length - 1 && <hr />}
                          </div>
                        ))
                      ) : (
                        "-"
                      )}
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
              disabled={start === 1}
            >
              Previous
            </button>
            <span>
              Halaman {start} dari {totalPages}
            </span>
            <button
              className="btn btn-secondary"
              onClick={() => setStart(start + 1)}
              disabled={start >= totalPages}
            >
              Next
            </button>
          </div>
        </>
      ) : (
        <p className="mt-3">Tidak ada data cafe.</p>
      )}
    </div>
  );
}
