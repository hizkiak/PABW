import { useState } from "react";

// Sampul diambil dari GET /api/books/{id}/cover (cover_url dari Laravel)
export default function BookCover({ book, className = "" }) {
  const [failed, setFailed] = useState(false);

  if (!book.cover_url || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 text-xs text-gray-500 dark:bg-gray-700 dark:text-gray-400 ${className}`}
      >
        Tanpa sampul
      </div>
    );
  }

  return (
    <img
      src={`${book.cover_url}?v=${encodeURIComponent(book.updated_at || "")}`}
      alt={`Sampul ${book.judul}`}
      className={`object-cover ${className}`}
      onError={() => setFailed(true)}
    />
  );
}
