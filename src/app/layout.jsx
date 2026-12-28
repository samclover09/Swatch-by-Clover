import "./globals.css";

export const metadata = {
  title: "Swatch by Clover — Find the feeling in every shade",
  description:
    "A thoughtful colour discovery studio. Explore the palette hiding in your photographs.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}