import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import BookCover from "../components/BookCover";

export default function BooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBooks() {
      try {
        const data = await apiRequest("/books");
        setBooks(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBooks();
  }, []);

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Koleksi Buku
          </h1>
          <p className="mt-1 text-gray-500 dark:text-gray-400">
            Daftar buku perpustakaan dari REST API SiPustaka.
          </p>
        </div>
        {token && (
          <Link
            to="/books/new"
            className="text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700"
          >
            Tambah Buku
          </Link>
        )}
      </div>

      {error && (
        <div
          className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200"
          role="alert"
        >
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500 dark:text-gray-400">
          Memuat daftar buku...
        </p>
      ) : books.length === 0 && !error ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Belum ada buku
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Koleksi masih kosong.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {books.map((book) => (
            <Link
              key={book.id}
              to={`/books/${book.id}`}
              className="flex flex-col bg-white border border-gray-200 rounded-lg shadow-xs hover:shadow-md transition-shadow dark:bg-gray-800 dark:border-gray-700 overflow-hidden"
            >
              <BookCover book={book} className="w-full h-56" />
              <div className="p-4">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-2">
                  {book.judul}
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {book.penulis}
                </p>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Stok: {book.stok}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
