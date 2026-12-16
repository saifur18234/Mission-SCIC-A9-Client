import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

// Better Auth is served by the Express backend at <SERVER_URL>/api/auth.
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000",
  plugins: [jwtClient()],
});
