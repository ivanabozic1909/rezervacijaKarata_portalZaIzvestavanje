export const dynamic = "force-dynamic";
import "./globals.css";

export const metadata = {
  title: "Portal za izveštavanje",
  description: "Statistika prodaje karata za koncerte",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="sr">
      <body className="bg-gray-100 text-gray-800 min-h-screen flex flex-col">
        
        {/* HEADER */}
        <header className="bg-gray-900 text-white shadow-md">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center">
            <h1 className="text-2xl font-bold">
              📊 Portal za izveštavanje
            </h1>
          </div>
        </header>

        {/* MAIN */}
        <main className="flex-1">
          <div className="max-w-6xl mx-auto px-6 py-10">
            <div className="bg-white rounded-xl shadow-md p-8">
              {children}
            </div>
          </div>
        </main>

        {/* FOOTER */}
        <footer className="bg-white border-t mt-10">
          <div className="max-w-6xl mx-auto px-6 py-4 text-center text-gray-500 text-sm">
            © {new Date().getFullYear()} Sistem za rezervaciju karata
          </div>
        </footer>

      </body>
    </html>
  );
}