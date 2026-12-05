import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export const metadata = {
  title: "Drop Cart",
  description: "A simple shopping cart application built with Next.js.",
};



export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}
        <Toaster richColors />
      </body>
    </html>
  );
}
