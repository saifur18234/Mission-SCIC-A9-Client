"use client";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

// Dashboard has its own sidebar shell — no marketing navbar/footer there.
export default function Shell({ children }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/dashboard")) return <>{children}</>;
  return (
    <>
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
    </>
  );
}
