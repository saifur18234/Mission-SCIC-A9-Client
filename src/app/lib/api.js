// All backend calls go to the existing Express server.
// NEXT_PUBLIC_SERVER_URL = public URL of that Express server.
export const SERVER_URL = (process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000").replace(/\/$/, "");

export async function api(path, options = {}) {
  const res = await fetch(`${SERVER_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

// Uploads go straight to Express (multipart). The ImgBB key never reaches the browser.
export async function uploadImage(file) {
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(`${SERVER_URL}/api/upload/image`, {
    method: "POST",
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.message || "Image upload failed.");
  }
  return data.url;
}

export async function fetchMe() {
  const { user } = await api("/api/me");
  return user;
}
