import { headers } from "next/headers";

// Better Auth now lives on the Express server. Forward the visitor's cookie
// there to mint a JWT for legacy server-side calls (e.g. /groups page).
export const getTokenFromServer = async () => {
  const cookie = (await headers()).get("cookie") || "";
  const serverUrl = (process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000").replace(/\/$/, "");
  try {
    const res = await fetch(`${serverUrl}/api/auth/token`, { headers: { cookie } });
    const data = await res.json().catch(() => null);
    return data?.token || null;
  } catch {
    return null;
  }
};
