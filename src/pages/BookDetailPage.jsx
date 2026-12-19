import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [book, setBook] = useState(null);
  const [error, setError] = useState("");
  const [borrowing, setBorrowing] = useState(false);

  useEffect(() => {
    apiRequest(`/books/${id}`)
      .then((data) => setBook(data?.data || data))
      .catch((err) => setError(err.message));
  }, [id]);

  async function borrow() {
    setError("");
    setBorrowing(true);
    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({ book_id: Number(id) }),
      });
      navigate("/loans");
    } catch (err) {
      setError(err.message);
    } finally {
      setBorrowing(false);
    }
  }

  async function removeBook() {
    if (!window.confirm("Hapus buku ini?")) return;
    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  if (!book && !error) return <p className="text-gray-500">Memuat detail buku...</p>;

  return (
    <section className="mx-auto max-w-4xl">
      <Link to="/" className="text-sm text-gray-500 hover:text-primary-600">← Kembali ke daftar buku</Link>
      {error && <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">Error: {error}</div>}
      {book && (
        <div className="mt-5 grid gap-8 rounded-2xl border border-gray-200 bg-white p-6 md:grid-cols-[300px_1fr] dark:border-gray-700 dark:bg-gray-800">
          <img
            src={`${import.meta.env.VITE_API_URL || "http://localhost:3000/api"}/books/${id}/cover`}
            alt={book.title}
            className="h-96 w-full rounded-xl bg-gray-100 object-cover"
            onError={(event) => { event.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='400'%3E%3Crect width='100%25' height='100%25' fill='%23e5e7eb'/%3E%3C/svg%3E"; }}
          />
          <div>
            <p className="font-medium text-primary-600">{book.author}</p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">{book.title}</h1>
            <dl className="mt-5 space-y-2 text-sm text-gray-600 dark:text-gray-300">
              {book.publisher && <div><dt className="inline font-semibold">Penerbit:</dt> <dd className="inline">{book.publisher}</dd></div>}
              {book.year && <div><dt className="inline font-semibold">Tahun:</dt> <dd className="inline">{book.year}</dd></div>}
              {book.isbn && <div><dt className="inline font-semibold">ISBN:</dt> <dd className="inline">{book.isbn}</dd></div>}
            </dl>
            <p className="mt-6 text-gray-600 dark:text-gray-300">{book.description || "Tidak ada deskripsi."}</p>
            {token && (
              <div className="mt-8 flex flex-wrap gap-3">
                <button onClick={borrow} disabled={borrowing} className="rounded-lg bg-primary-700 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50">
                  {borrowing ? "Memproses..." : "Pinjam Buku"}
                </button>
                <Link to={`/books/${id}/edit`} className="rounded-lg border px-5 py-2.5 text-sm font-medium">Ubah</Link>
                <button onClick={removeBook} className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white">Hapus</button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
