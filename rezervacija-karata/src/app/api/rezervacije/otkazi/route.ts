import { NextResponse } from "next/server";
import { db } from "@/db";
import { rezervacije } from "@/db/schema/rezervacija";
import { rezervisanaMesta } from "@/db/schema/rezervisanoMesto";
import { koncerti } from "@/db/schema/koncert";
import { lokacije } from "@/db/schema/lokacija";
import { eq, and } from "drizzle-orm";
import { publishEvent } from "@/queue/publisher";

export async function PATCH(req: Request) {
  try {

    const { sifra, email } = await req.json();

    const [rez] = await db
      .select()
      .from(rezervacije)
      .where(
        and(
          eq(rezervacije.sifra, sifra),
          eq(rezervacije.email, email)
        )
      );

    if (!rez) {
      return NextResponse.json(
        { message: "Rezervacija nije nađena" },
        { status: 404 }
      );
    }

    // 🔹 Broj karata
    const mesta = await db
      .select()
      .from(rezervisanaMesta)
      .where(eq(rezervisanaMesta.rezervacijaId, rez.rezervacijaId));

    const brojKarata = mesta.length;

    // 🔹 Koncert i lokacija
    const koncert = await db
      .select({
        koncertId: koncerti.koncertId,
        nazivKoncerta: koncerti.naziv,
        lokacijaId: lokacije.lokacijaId,
        nazivLokacije: lokacije.naziv
      })
      .from(koncerti)
      .leftJoin(lokacije, eq(koncerti.lokacijaId, lokacije.lokacijaId))
      .where(eq(koncerti.koncertId, rez.koncertId));

    const k = koncert[0];

    // 🔥 API samo šalje event
    await publishEvent({
      event: "TICKET_CANCELLED",

      rezervacijaId: rez.rezervacijaId,

      koncertId: k.koncertId,
      nazivKoncerta: k.nazivKoncerta,

      lokacijaId: k.lokacijaId,
      nazivLokacije: k.nazivLokacije,

      brojKarata,
      ukupnaCena: rez.ukupnaCena,

      sifra: rez.sifra,
      email: rez.email,
      vreme: new Date().toISOString()
    });

    return NextResponse.json({
      message: "Zahtev za otkazivanje je poslat na obradu."
    });

  } catch (error: any) {

    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );

  }
}