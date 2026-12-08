import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import BookCover from "../components/BookCover";

// Sama dengan aturan StoreBookRequest: jpg/jpeg/png, maksimal 2 MB
const ACCEPTED_COVER = ".jpg,.jpeg,.png";
const COVER_TYPES = ["image/jpeg", "image/png"];
const MAX_COVER_SIZE = 2 * 1024 * 1024;

const FIELD =
  "bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white";
const LABEL = "block mb-2 text-sm font-medium text-gray-900 dark:text-white";

export default function BookFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    judul: "",
    penulis: "",
    penerbit: "",
    tahun_terbit: "",
    stok: "",
  });
  const [cover, setCover] = useState(null);
  const [preview, setPreview] = useState("");
  const [removeCover, setRemoveCover] = useState(false);
  const [currentBook, setCurrentBook] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setCurrentBook(data);
        setForm({
          judul: data.judul,
          penulis: data.penulis,
          penerbit: data.penerbit,
          tahun_terbit: data.tahun_terbit,
          stok: data.stok,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id, isEdit]);

  // Membersihkan URL pratinjau agar tidak membebani memori
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function resetCover(event) {
    event.target.value = "";
    setCover(null);
    setPreview("");
  }

  function handleCoverChange(event) {
    const selected = event.target.files[0] || null;

    if (selected && !COVER_TYPES.includes(selected.type)) {
      setError("Sampul harus berformat jpg, jpeg, atau png.");
      resetCover(event);
      return;
    }
    if (selected && selected.size > MAX_COVER_SIZE) {
      setError("Ukuran sampul maksimal 2 MB.");
      resetCover(event);
      return;
    }

    setError("");
    setCover(selected);
    setPreview(selected ? URL.createObjectURL(selected) : "");
    if (selected) setRemoveCover(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    // multipart/form-data agar sampul dapat ikut diunggah
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    if (cover) formData.append("cover", cover);

    if (isEdit) {
      // Method spoofing: PHP hanya membaca file pada request POST
      formData.append("_method", "PATCH");
      if (!cover && removeCover) formData.append("remove_cover", "1");
    }

    try {
      const saved = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body: formData,
      });
      navigate(`/books/${saved.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <p className="py-16 text-center text-gray-500 dark:text-gray-400">
        Memuat form...
      </p>
    );
  }

  return (
    <section className="max-w-2xl mx-auto my-6 p-6 sm:p-8 bg-white border border-gray-200 rounded-xl shadow-xs dark:bg-gray-800 dark:border-gray-700">
      <Link
        to={isEdit ? `/books/${id}` : "/"}
        className="text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600"
      >
        ← Batal & Kembali
      </Link>
      <h1 className="mt-3 mb-6 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
        {isEdit ? "Edit Buku" : "Tambah Buku Baru"}
      </h1>

      {error && (
        <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400 border border-red-200">
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="judul" className={LABEL}>
            Judul Buku
          </label>
          <input
            id="judul"
            name="judul"
            value={form.judul}
            onChange={handleChange}
            maxLength={200}
            className={FIELD}
            required
          />
        </div>

        <div>
          <label htmlFor="penulis" className={LABEL}>
            Penulis
          </label>
          <input
            id="penulis"
            name="penulis"
            value={form.penulis}
            onChange={handleChange}
            maxLength={100}
            className={FIELD}
            required
          />
        </div>

        <div>
          <label htmlFor="penerbit" className={LABEL}>
            Penerbit
          </label>
          <input
            id="penerbit"
            name="penerbit"
            value={form.penerbit}
            onChange={handleChange}
            maxLength={100}
            className={FIELD}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="tahun_terbit" className={LABEL}>
              Tahun Terbit
            </label>
            <input
              id="tahun_terbit"
              name="tahun_terbit"
              type="number"
              min="1900"
              max={new Date().getFullYear()}
              value={form.tahun_terbit}
              onChange={handleChange}
              className={FIELD}
              required
            />
          </div>
          <div>
            <label htmlFor="stok" className={LABEL}>
              Stok
            </label>
            <input
              id="stok"
              name="stok"
              type="number"
              min="0"
              value={form.stok}
              onChange={handleChange}
              className={FIELD}
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="cover" className={LABEL}>
            Sampul (jpg, jpeg, png, maks. 2 MB)
          </label>
          <input
            id="cover"
            name="cover"
            type="file"
            accept={ACCEPTED_COVER}
            onChange={handleCoverChange}
            className={FIELD}
          />

          <div className="mt-3">
            {preview ? (
              <div>
                <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">
                  Pratinjau sampul baru
                </p>
                <img
                  src={preview}
                  alt="Pratinjau sampul"
                  className="w-32 h-44 object-cover rounded-lg border border-gray-200 dark:border-gray-700"
                />
              </div>
            ) : (
              isEdit &&
              currentBook?.cover_url &&
              !removeCover && (
                <div>
                  <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">
                    Sampul saat ini
                  </p>
                  <BookCover
                    book={currentBook}
                    className="w-32 h-44 rounded-lg border border-gray-200 dark:border-gray-700"
                  />
                </div>
              )
            )}
          </div>

          {isEdit && currentBook?.cover_url && !cover && (
            <label className="mt-3 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                checked={removeCover}
                onChange={(e) => setRemoveCover(e.target.checked)}
              />
              Hapus sampul saat ini
            </label>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-3 text-center dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors disabled:opacity-50 cursor-pointer"
        >
          {submitting
            ? "Menyimpan..."
            : isEdit
              ? "Simpan Perubahan"
              : "Simpan Buku"}
        </button>
      </form>
    </section>
  );
}
