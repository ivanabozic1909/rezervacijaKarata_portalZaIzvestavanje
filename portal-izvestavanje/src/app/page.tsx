export const dynamic = "force-dynamic";

import { db } from "@/db";
import { statistikaKoncerti, statistikaLokacije } from "@/db/schema";

export default async function PortalHome() {

  const koncerti = await db.select().from(statistikaKoncerti);
  const lokacije = await db.select().from(statistikaLokacije);

  return (
    <main className="p-10 bg-gray-50 min-h-screen text-slate-900">

      <div className="max-w-5xl mx-auto">

        <h1 className="text-4xl font-black mb-2 uppercase tracking-tight">
          Portal za izveštavanje
        </h1>

        <p className="text-gray-500 mb-10 italic">
          Statistika prodaje karata u realnom vremenu
        </p>

        {/* ===================== */}
        {/* STATISTIKA KONCERATA */}
        {/* ===================== */}

        <h2 className="text-2xl font-bold mb-4">
          Broj kupljenih karata po koncertima
        </h2>

        <div className="bg-white rounded-2xl shadow-xl border overflow-hidden mb-12">

          <table className="w-full text-left">

            <thead className="bg-gray-900 text-white">
              <tr>
                <th className="p-4">Naziv koncerta</th>
                <th className="p-4 text-center">Broj karata</th>
              </tr>
            </thead>

            <tbody>

              {koncerti.length === 0 ? (
                <tr>
                  <td colSpan={2} className="p-10 text-center text-gray-400">
                    Nema podataka
                  </td>
                </tr>
              ) : (
                koncerti.map((k) => (
                  <tr key={k.id} className="border-b hover:bg-blue-50">

                    <td className="p-4 font-bold">
                      {k.nazivKoncerta}
                    </td>

                    <td className="p-4 text-center">
                      <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-black">
                        {k.brojKupljenihKarata}
                      </span>
                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

        {/* ===================== */}
        {/* STATISTIKA LOKACIJA */}
        {/* ===================== */}

        <h2 className="text-2xl font-bold mb-4">
          Broj kupljenih karata po lokacijama
        </h2>

        <div className="bg-white rounded-2xl shadow-xl border overflow-hidden">

          <table className="w-full text-left">

            <thead className="bg-gray-900 text-white">
              <tr>
                <th className="p-4">Lokacija</th>
                <th className="p-4 text-center">Broj karata</th>
              </tr>
            </thead>

            <tbody>

              {lokacije.length === 0 ? (
                <tr>
                  <td colSpan={2} className="p-10 text-center text-gray-400">
                    Nema podataka
                  </td>
                </tr>
              ) : (
                lokacije.map((l) => (
                  <tr key={l.id} className="border-b hover:bg-blue-50">

                    <td className="p-4 font-bold">
                      {l.nazivLokacije}
                    </td>

                    <td className="p-4 text-center">
                      <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full font-black">
                        {l.ukupnoProdato}
                      </span>
                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

      </div>

    </main>
  );
}