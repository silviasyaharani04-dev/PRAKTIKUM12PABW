import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";

const EMPTY_FORM = {
  title: "",
  author: "",
  isbn: "",
  publisher: "",
  year: "",
  description: "",
};

export default function BookFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [cover, setCover] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    apiRequest(`/books/${id}`)
      .then((data) => {
        const book = data?.data || data;
        setForm({
          title: book.title || "",
          author: book.author || "",
          isbn: book.isbn || "",
          publisher: book.publisher || "",
          year: book.year || "",
          description: book.description || "",
        });
      })
      .catch((err) => setError(err.message));
  }, [id, isEdit]);

  useEffect(() => () => {
    if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
  }, [preview]);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function handleCover(event) {
    const file = event.target.files[0] || null;
    setError("");

    if (file) {
      if (!["image/jpeg", "image/png"].includes(file.type) &&
          !/\.(jpg|jpeg|png)$/i.test(file.name)) {
        setError("Format sampul harus JPG, JPEG, atau PNG.");
        event.target.value = "";
        setCover(null);
        setPreview("");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        setError("Ukuran sampul maksimal 2 MB.");
        event.target.value = "";
        setCover(null);
        setPreview("");
        return;
      }
      setCover(file);
      setPreview(URL.createObjectURL(file));
    }
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    if (cover) body.append("cover", cover);
    if (isEdit) body.append("_method", "PATCH");

    try {
      const data = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body,
      });
      navigate(`/books/${data?.id || data?.data?.id || id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <Link to={isEdit ? `/books/${id}` : "/"} className="text-sm text-gray-500 hover:text-primary-600">← Kembali</Link>
      <h1 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">{isEdit ? "Ubah Buku" : "Tambah Buku"}</h1>
      {error && <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">Error: {error}</div>}
      <form onSubmit={submit} className="mt-6 space-y-4">
        {[
          ["title", "Judul", "text"],
          ["author", "Penulis", "text"],
          ["isbn", "ISBN", "text"],
          ["publisher", "Penerbit", "text"],
          ["year", "Tahun Terbit", "number"],
        ].map(([name, label, type]) => (
          <div key={name}>
            <label className="mb-2 block text-sm font-medium" htmlFor={name}>{label}</label>
            <input id={name} name={name} type={type} value={form[name]} onChange={handleChange} required={name === "title" || name === "author"}
              className="w-full rounded-lg border border-gray-300 p-2.5 text-sm dark:border-gray-600 dark:bg-gray-700" />
          </div>
        ))}
        <div>
          <label className="mb-2 block text-sm font-medium" htmlFor="description">Deskripsi</label>
          <textarea id="description" name="description" rows="5" value={form.description} onChange={handleChange}
            className="w-full rounded-lg border border-gray-300 p-2.5 text-sm dark:border-gray-600 dark:bg-gray-700" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium" htmlFor="cover">Sampul (JPG/JPEG/PNG, maks. 2 MB)</label>
          <input id="cover" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" onChange={handleCover}
            className="w-full rounded-lg border border-gray-300 p-2.5 text-sm dark:border-gray-600 dark:bg-gray-700" />
          {preview && <img src={preview} alt="Pratinjau sampul" className="mt-4 h-56 w-full rounded-lg object-contain bg-gray-100" />}
          {isEdit && !preview && (
            <img src={`${import.meta.env.VITE_API_URL || "http://localhost:8000/api"}/books/${id}/cover`} alt="Sampul saat ini"
              className="mt-4 h-56 w-full rounded-lg object-contain bg-gray-100"
              onError={(event) => { event.currentTarget.style.display = "none"; }} />
          )}
        </div>
        <button type="submit" disabled={submitting}
          className="w-full rounded-lg bg-primary-700 px-5 py-3 text-sm font-medium text-white disabled:opacity-50">
          {submitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Tambah Buku"}
        </button>
      </form>
    </section>
  );
}
