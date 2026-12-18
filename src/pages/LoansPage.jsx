import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

function unwrapList(data) {
  return Array.isArray(data) ? data : data?.data || [];
}

export default function LoansPage() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadLoans() {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest("/loans");
      setLoans(unwrapList(data));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadLoans(); }, []);

  async function updateStatus(loan) {
    setError("");
    try {
      await apiRequest(`/loans/${loan.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Dikembalikan" }),
      });
      await loadLoans();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteLoan(loan) {
    if (!window.confirm("Hapus riwayat peminjaman ini?")) return;
    setError("");
    try {
      await apiRequest(`/loans/${loan.id}`, { method: "DELETE" });
      await loadLoans();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="mx-auto max-w-4xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Peminjaman Saya</h1>
        <Link to="/" className="text-sm font-medium text-primary-600">Cari buku</Link>
      </div>
      {error && <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">Error: {error}</div>}
      {loading ? (
        <p className="text-gray-500">Memuat peminjaman...</p>
      ) : loans.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-gray-500">Belum ada peminjaman.</div>
      ) : (
        <div className="space-y-4">
          {loans.map((loan) => (
            <article key={loan.id} className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">{loan.book?.title || `Buku #${loan.book_id}`}</h2>
                  <p className="mt-1 text-sm text-gray-500">Status: <strong>{loan.status || "Dipinjam"}</strong></p>
                  {loan.loan_date && <p className="text-sm text-gray-500">Tanggal pinjam: {loan.loan_date}</p>}
                </div>
                <div className="flex gap-2">
                  {loan.status !== "Dikembalikan" && (
                    <button onClick={() => updateStatus(loan)} className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white">
                      Tandai Dikembalikan
                    </button>
                  )}
                  <button onClick={() => deleteLoan(loan)} className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white">
                    Hapus
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
