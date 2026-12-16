import Script from "next/script";
import { Archivo, Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import Shell from "./components/Shell";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata = {
  title: "PizzaHub — Order from local pizza vendors",
  description:
    "Browse admin-approved pizzas from local vendors and order in minutes. Demo payment — no real charge at checkout.",
};

const themeInit = `(function(){try{var t=localStorage.getItem('pizza-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})()`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${inter.variable} h-full antialiased`}
    >
      <head>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: themeInit,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Shell>{children}</Shell>
        <Toaster
          position="top-right"
          toastOptions={{ style: { borderRadius: "12px" } }}
        />
      </body>
    </html>
  );
}
