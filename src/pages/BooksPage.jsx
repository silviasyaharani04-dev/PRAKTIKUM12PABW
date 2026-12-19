import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function unwrapList(data) {
  return Array.isArray(data) ? data : data?.data || [];
}

export default function BooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/books")
      .then((data) => setBooks(unwrapList(data)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <div className="flex items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-sm font-semibold text-primary-600">Katalog Digital</p>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Daftar Buku</h1>
        </div>
        {token && (
          <Link to="/books/new" className="rounded-lg bg-primary-700 px-4 py-2.5 text-sm font-medium text-white">
            + Tambah Buku
          </Link>
        )}
      </div>

      {error && <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">Error: {error}</div>}
      {loading ? (
        <p className="text-gray-500">Memuat buku...</p>
      ) : books.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-gray-500">Belum ada buku.</div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <article key={book.id} className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <div className="h-44 bg-gray-100 dark:bg-gray-700">
                <img
                  src={`${import.meta.env.VITE_API_URL || "http://localhost:3000/api"}/books/${book.id}/cover`}
                  alt={book.title}
                  className="h-full w-full object-cover"
                  onError={(event) => { event.currentTarget.style.display = "none"; }}
                />
              </div>
              <div className="p-5">
                <p className="text-xs font-medium text-primary-600">{book.author || "-"}</p>
                <h2 className="mt-1 text-xl font-bold text-gray-900 dark:text-white">{book.title}</h2>
                <p className="mt-2 line-clamp-2 text-sm text-gray-500">{book.description || "Tidak ada deskripsi."}</p>
                <Link to={`/books/${book.id}`} className="mt-4 inline-block text-sm font-medium text-primary-600 hover:underline">
                  Lihat detail
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
