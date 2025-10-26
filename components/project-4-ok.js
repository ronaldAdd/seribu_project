"use client";

import { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

// ======================================================
// HALAMAN UTAMA
// ======================================================
export default function CafesPage() {
  const [cafes, setCafes] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [allData, setAllData] = useState([]);
  const [start, setStart] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);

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
      address: cafe.address,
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
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Cafe Bandung");

    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "daftar-cafe-bandung.xlsx");
  };

  // ======================================================
  // EXPORT TO PDF pakai pdf-lib
  // ======================================================
  const exportToPDF = async () => {
    if (allData.length === 0) {
      alert("Data belum dimuat!");
      return;
    }

    setIsExportingPDF(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const page = pdfDoc.addPage([595.28, 841.89]); // A4
      const { width, height } = page.getSize();
      const margin = 40;
      let y = height - margin;

      page.drawText("Laporan Daftar Cafe Bandung", {
        x: margin,
        y,
        size: 16,
        font: bold,
        color: rgb(0, 0, 0),
      });
      y -= 20;
      page.drawText(`Dibuat pada: ${new Date().toLocaleDateString("id-ID")}`, {
        x: margin,
        y,
        size: 10,
        font,
        color: rgb(0.3, 0.3, 0.3),
      });
      y -= 25;

      for (let i = 0; i < allData.length; i++) {
        const cafe = allData[i];

        // Ganti halaman kalau terlalu bawah
        if (y < 100) {
          y = height - margin;
          pdfDoc.addPage();
        }
        const currentPage = pdfDoc.getPage(pdfDoc.getPageCount() - 1);

        // Nama cafe
        currentPage.drawText(`${i + 1}. ${cafe.name}`, {
          x: margin,
          y,
          size: 12,
          font: bold,
          color: rgb(0, 0, 0),
        });
        y -= 14;

        const lines = [
          `Rating: ${cafe.rating || "-"}`,
          `Alamat: ${cafe.alamat_google || "-"}`,
          `Harga: ${cafe.range_harga || "-"}`,
          `Telepon: ${cafe.phone_number || "-"}`,
        ];

        lines.forEach((line) => {
          currentPage.drawText(line, {
            x: margin + 10,
            y,
            size: 10,
            font,
            color: rgb(0.2, 0.2, 0.2),
          });
          y -= 12;
        });

        // Ulasan
        if (cafe.reviews_detail && cafe.reviews_detail.length > 0) {
          currentPage.drawText("Ulasan Pengunjung:", {
            x: margin + 10,
            y,
            size: 10,
            font: bold,
            color: rgb(0, 0, 0),
          });
          y -= 12;

          cafe.reviews_detail.forEach((r) => {
            const reviewText = `- ${r.nama} (${r.rating}, ${r.tanggal}): ${r.isi}`;
            const wrapped = wrapText(reviewText, 85);
            wrapped.forEach((line) => {
              currentPage.drawText(line, {
                x: margin + 20,
                y,
                size: 9,
                font,
                color: rgb(0.1, 0.1, 0.1),
              });
              y -= 11;
            });
          });
        }

        y -= 15; // spasi antar cafe
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      saveAs(blob, "Laporan-Cafe-Bandung.pdf");
    } catch (err) {
      console.error("Gagal membuat PDF:", err);
      alert("Terjadi kesalahan saat membuat PDF.");
    } finally {
      setIsExportingPDF(false);
    }
  };

  // Fungsi pembungkus teks panjang
  function wrapText(text, maxCharsPerLine) {
    const words = text.split(" ");
    const lines = [];
    let currentLine = "";
    for (const word of words) {
      if ((currentLine + word).length > maxCharsPerLine) {
        lines.push(currentLine.trim());
        currentLine = word + " ";
      } else {
        currentLine += word + " ";
      }
    }
    if (currentLine.trim()) lines.push(currentLine.trim());
    return lines;
  }

  // ======================================================
  // RENDER UI
  // ======================================================
  return (
    <div className="container mt-5">
      <h2>Daftar Cafe Bandung</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <div className="d-flex gap-2">
          <button
            className="btn btn-success"
            onClick={exportToExcel}
            disabled={loading}
          >
            📁 Export ke Excel
          </button>

          <button
            className="btn btn-danger"
            onClick={exportToPDF}
            disabled={isExportingPDF}
          >
            {isExportingPDF ? "⏳ Membuat PDF..." : "📄 Export ke PDF"}
          </button>
        </div>

        <span>
          Total: <strong>{total}</strong> data
        </span>
      </div>

      {loading ? (
        <p>Memuat data...</p>
      ) : (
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
                <th>Alamat Google</th>
                <th>Harga</th>
                <th>Telepon</th>
                <th>Ulasan</th>
              </tr>
            </thead>
            <tbody>
              {cafes.map((cafe) => (
                <tr key={cafe.id}>
                  <td>{cafe.id}</td>
                  <td>{cafe.name}</td>
                  <td>{cafe.rating}</td>
                  <td>{cafe.alamat_google}</td>
                  <td>{cafe.range_harga}</td>
                  <td>{cafe.phone_number}</td>
                  <td>
                    {cafe.reviews_detail?.length
                      ? `${cafe.reviews_detail.length} ulasan`
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Overlay loader */}
      {isExportingPDF && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(255,255,255,0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
          }}
        >
          <div className="text-center">
            <div
              className="spinner-border text-danger mb-3"
              role="status"
              style={{ width: "3rem", height: "3rem" }}
            />
            <div>Membuat file PDF... mohon tunggu</div>
          </div>
        </div>
      )}
    </div>
  );
}
