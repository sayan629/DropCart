import "./globals.css";

const geistSans = Geist({
  title: "Drop Cart",
  description: "A simple shopping cart application built with Next.js.",
});



export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
