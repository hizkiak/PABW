import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

const RETURNED = "Dikembalikan";

function today() {
  return new Date().toLocaleDateString("en-CA");
}

// Laravel mengirim tanggal berformat YYYY-MM-DD
function formatDate(dateString) {
  if (!dateString) return "-";
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function LoansPage() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  async function loadLoans() {
    try {
      const data = await apiRequest("/loans");
      setLoans(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // oxlint-disable-next-line react-hooks/set-state-in-effect
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadLoans();
  }, []);

  async function handleReturn(loan) {
    setError("");
    setBusyId(loan.id);
    try {
      await apiRequest(`/loans/${loan.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: RETURNED, tanggal_kembali: today() }),
      });
      await loadLoans();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(loan) {
    if (!window.confirm("Hapus data peminjaman ini?")) return;
    setError("");
    setBusyId(loan.id);
    try {
      await apiRequest(`/loans/${loan.id}`, { method: "DELETE" });
      await loadLoans();
    } catch (err) {
      // Contoh: 403 jika bukan milik pengguna
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section>
      <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
        Peminjaman Saya
      </h1>
      <p className="mt-1 mb-8 text-gray-500 dark:text-gray-400">
        Daftar buku yang Anda pinjam.
      </p>

      {error && (
        <div
          className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200"
          role="alert"
        >
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500 dark:text-gray-400">Memuat peminjaman...</p>
      ) : loans.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Belum ada peminjaman
          </h3>
          <Link
            to="/"
            className="mt-2 inline-block text-primary-600 hover:underline text-sm font-medium"
          >
            Pilih buku untuk dipinjam
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl">
          <table className="w-full text-sm text-left text-gray-700 dark:text-gray-300">
            <thead className="text-xs bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
              <tr>
                <th className="px-4 py-3">Buku</th>
                <th className="px-4 py-3">Tanggal pinjam</th>
                <th className="px-4 py-3">Tanggal kembali</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => {
                const returned = loan.status === RETURNED;
                return (
                  <tr
                    key={loan.id}
                    className="border-t border-gray-100 dark:border-gray-700"
                  >
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                      {loan.book ? (
                        <Link
                          to={`/books/${loan.book.id}`}
                          className="hover:text-primary-600"
                        >
                          {loan.book.judul}
                        </Link>
                      ) : (
                        `Buku #${loan.book_id}`
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {formatDate(loan.tanggal_pinjam)}
                    </td>
                    <td className="px-4 py-3">
                      {formatDate(loan.tanggal_kembali)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-medium px-2.5 py-0.5 rounded-sm ${
                          returned
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {loan.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {!returned && (
                          <button
                            onClick={() => handleReturn(loan)}
                            disabled={busyId === loan.id}
                            className="text-white bg-primary-700 hover:bg-primary-800 rounded-lg text-xs px-3 py-1.5 disabled:opacity-50 cursor-pointer"
                          >
                            Tandai dikembalikan
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(loan)}
                          disabled={busyId === loan.id}
                          className="text-white bg-red-600 hover:bg-red-700 rounded-lg text-xs px-3 py-1.5 disabled:opacity-50 cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
