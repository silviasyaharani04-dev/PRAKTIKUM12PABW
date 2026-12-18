const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("access_token"); // ambil token dr browser

  const isFormData = options.body instanceof FormData;

  const headers = {
    // Meminta Laravel selalu mengembalikan respons dalam format JSON
    Accept: "application/json",
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    // Kirim request ke endpoint gabungan API_URL + path
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    // Ditangkap jika server mati atau tidak ada koneksi jaringan
    throw new Error(
      "Tidak dapat terhubung ke server. Pastikan backend Laravel (php artisan serve) sedang berjalan.",
    );
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    if (response.status === 401 && token) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth:expired"));
    }

    const validationMessage = data?.errors
      ? Object.values(data.errors).flat().join(" ")
      : "";
    const statusMessages = {
      401: "Sesi login tidak valid atau telah berakhir.",
      403: "Anda tidak memiliki hak akses untuk melakukan tindakan ini.",
      404: "Data yang diminta tidak ditemukan.",
      409: "Permintaan konflik dengan data yang sudah ada.",
      422: "Data yang dikirim tidak valid.",
    };
    const message =
      validationMessage ||
      data?.message ||
      statusMessages[response.status] ||
      `Request gagal dengan status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.errors = data?.errors || null;
    throw error;
  }

  if (options.responseType === "blob") {
    return response.blob();
  }

  const data = await response.json().catch(() => null);
  return data;
}