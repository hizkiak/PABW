import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import BookCover from "../components/BookCover";

// Tanggal lokal hari ini dalam format YYYY-MM-DD
function today() {
  return new Date().toLocaleDateString("en-CA");
}

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setBook(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id]);

  async function handleDelete() {
    if (
      !window.confirm(
        "Hapus buku ini beserta sampulnya? Tindakan ini tidak dapat dibatalkan.",
      )
    )
      return;
    setError("");
    setBusy(true);
    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      // Contoh: 409 jika buku masih memiliki data peminjaman
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleBorrow() {
    setError("");
    setBusy(true);
    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({ book_id: Number(id), tanggal_pinjam: today() }),
      });
      navigate("/loans");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <p className="py-16 text-center text-gray-500 dark:text-gray-400">
        Memuat buku...
      </p>
    );
  }

  if (!book) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-center">
        <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400">
          {error || "Buku tidak ditemukan"}
        </div>
        <Link
          to="/"
          className="text-primary-600 dark:text-primary-400 hover:underline font-medium"
        >
          ← Kembali ke daftar buku
        </Link>
      </div>
    );
  }

  return (
    <article className="max-w-4xl mx-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-xs p-6 sm:p-8">
      <Link
        to="/"
        className="text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600"
      >
        ← Kembali ke Semua Buku
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-[240px_1fr]">
        <BookCover
          book={book}
          className="w-full h-80 rounded-lg border border-gray-200 dark:border-gray-700"
        />

        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            {book.judul}
          </h1>
          <p className="mt-1 text-lg text-gray-600 dark:text-gray-300">
            {book.penulis}
          </p>

          <dl className="mt-6 grid grid-cols-[110px_1fr] gap-y-2 text-sm text-gray-700 dark:text-gray-300">
            <dt className="font-medium">Penerbit</dt>
            <dd>{book.penerbit}</dd>
            <dt className="font-medium">Tahun terbit</dt>
            <dd>{book.tahun_terbit}</dd>
            <dt className="font-medium">Stok</dt>
            <dd>{book.stok}</dd>
          </dl>

          {error && (
            <div className="p-4 mt-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400 border border-red-200">
              <span className="font-medium">Error:</span> {error}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            {token ? (
              <>
                <button
                  onClick={handleBorrow}
                  disabled={busy}
                  className="text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-50 cursor-pointer"
                >
                  {busy ? "Memproses..." : "Pinjam Buku"}
                </button>
                <Link
                  to={`/books/${id}/edit`}
                  className="text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 font-medium rounded-lg text-sm px-5 py-2.5"
                >
                  Edit Buku
                </Link>
                <button
                  onClick={handleDelete}
                  disabled={busy}
                  className="text-white bg-red-600 hover:bg-red-700 font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-50 cursor-pointer"
                >
                  Hapus Buku
                </button>
              </>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                <Link
                  to="/login"
                  state={{ from: `/books/${id}` }}
                  className="text-primary-600 hover:underline font-medium"
                >
                  Login
                </Link>{" "}
                untuk meminjam atau mengelola buku.
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
