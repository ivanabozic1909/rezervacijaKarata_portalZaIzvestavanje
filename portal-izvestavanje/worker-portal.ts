import * as amqp from "amqplib";
import { db } from "./src/db";
import { statistikaKoncerti, statistikaLokacije } from "./src/db/schema";
import { eq } from "drizzle-orm";

const EXCHANGE = "rezervacije_exchange";
const QUEUE_NAME = "reporting_queue";
const RABBIT_URL = process.env.RABBITMQ_URL || "amqp://rabbitmq";

async function startWorker() {
const connection = await amqp.connect(RABBIT_URL);
const channel = await connection.createChannel();

// 🔥 Kreiramo exchange
await channel.assertExchange(EXCHANGE, "fanout", { durable: true });

// 🔥 Kreiramo queue
const q = await channel.assertQueue(QUEUE_NAME, { durable: true });

// 🔥 Povezujemo queue sa exchange
await channel.bindQueue(q.queue, EXCHANGE, "");

console.log("📊 Reporting worker sluša događaje...");

channel.consume(q.queue, async (msg) => {

    if (!msg) return;

    try {

      const data = JSON.parse(msg.content.toString());

      console.log("📩 Event:", data.event);

      // =====================================
      // NOVA REZERVACIJA
      // =====================================
      if (data.event === "TICKET_CREATED") {

        const {
          koncertId,
          nazivKoncerta,
          lokacijaId,
          nazivLokacije,
          izabranaMesta,
          ukupnaCena
        } = data;

        const brojKarata = izabranaMesta.length;

        // ==============================
        // STATISTIKA KONCERTA
        // ==============================
        const koncertStat = await db.query.statistikaKoncerti.findFirst({
          where: eq(statistikaKoncerti.koncertId, koncertId),
        });

        if (koncertStat) {

          await db
            .update(statistikaKoncerti)
            .set({
             brojKupljenihKarata:
  (koncertStat.brojKupljenihKarata ?? 0) + brojKarata,

              ukupnaZarada: (
                Number(koncertStat.ukupnaZarada) + Number(ukupnaCena)
              ).toString(),

              poslednjaIzmena: new Date(),
            })
            .where(eq(statistikaKoncerti.koncertId, koncertId));

        } else {

          await db.insert(statistikaKoncerti).values({
            koncertId,
            nazivKoncerta,
            brojKupljenihKarata: brojKarata,
            ukupnaZarada: ukupnaCena,
            poslednjaIzmena: new Date(),
          });

        }

        // ==============================
        // STATISTIKA LOKACIJE
        // ==============================
        const lokacijaStat = await db.query.statistikaLokacije.findFirst({
          where: eq(statistikaLokacije.lokacijaId, lokacijaId),
        });

        if (lokacijaStat) {

          await db
            .update(statistikaLokacije)
            .set({
              ukupnoProdato:
  (lokacijaStat.ukupnoProdato ?? 0) + brojKarata,
            })
            .where(eq(statistikaLokacije.lokacijaId, lokacijaId));

        } else {

          await db.insert(statistikaLokacije).values({
            lokacijaId,
            nazivLokacije,
            ukupnoProdato: brojKarata,
          });

        }

      }

      // =====================================
// OTKAZIVANJE REZERVACIJE
// =====================================

if (data.event === "TICKET_CANCELLED") {

  const {
    koncertId,
    lokacijaId,
    brojKarata
  } = data;

  // koncert statistika
  const koncertStat = await db.query.statistikaKoncerti.findFirst({
    where: eq(statistikaKoncerti.koncertId, koncertId),
  });

  if (koncertStat) {

    await db
  .update(statistikaKoncerti)
  .set({
    brojKupljenihKarata:
      (koncertStat.brojKupljenihKarata ?? 0) - brojKarata
  })
  .where(eq(statistikaKoncerti.koncertId, koncertId));
  }

  // lokacija statistika
  const lokacijaStat = await db.query.statistikaLokacije.findFirst({
    where: eq(statistikaLokacije.lokacijaId, lokacijaId),
  });

  if (lokacijaStat) {

    await db
  .update(statistikaLokacije)
  .set({
    ukupnoProdato:
      (lokacijaStat.ukupnoProdato ?? 0) - brojKarata
  })
  .where(eq(statistikaLokacije.lokacijaId, lokacijaId));
  }

}
// =====================================
// IZMENA REZERVACIJE
// =====================================

// =====================================
// IZMENA REZERVACIJE
// =====================================

if (data.event === "TICKET_UPDATED") {

  const {
    koncertId,
    lokacijaId,
    stariBrojKarata,
    noviBrojKarata
  } = data;

  const razlika = noviBrojKarata - stariBrojKarata;

  // koncert statistika
  const koncertStat = await db.query.statistikaKoncerti.findFirst({
    where: eq(statistikaKoncerti.koncertId, koncertId),
  });

  if (koncertStat) {

    await db.update(statistikaKoncerti)
      .set({
        brojKupljenihKarata:
          (koncertStat.brojKupljenihKarata ?? 0) + razlika
      })
      .where(eq(statistikaKoncerti.koncertId, koncertId));

  }

  // lokacija statistika
  const lokacijaStat = await db.query.statistikaLokacije.findFirst({
    where: eq(statistikaLokacije.lokacijaId, lokacijaId),
  });

  if (lokacijaStat) {

    await db.update(statistikaLokacije)
      .set({
        ukupnoProdato:
          (lokacijaStat.ukupnoProdato ?? 0) + razlika
      })
      .where(eq(statistikaLokacije.lokacijaId, lokacijaId));

  }

}

      channel.ack(msg);

    } catch (error) {

      console.error("❌ Greška u reporting workeru:", error);
      channel.nack(msg, false, false);

    }

  });

}

startWorker().catch(console.error);